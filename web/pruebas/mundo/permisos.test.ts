import { beforeEach, describe, expect, it } from 'vitest'
import { responderPropuesta } from '../../src/mundo/compania'
import { abrirConvocatoria, programar } from '../../src/mundo/competencias'
import { conPermiso, responder } from '../../src/mundo/invitaciones'
import { alternarEnPeticion, cambiarPermiso, datosPermiso, pedirPermisos } from '../../src/mundo/permisos'
import type { Competencia, Ctx, Propuesta } from '../../src/mundo/tipos'
import { partida, type Partida } from './apoyo'

/** Tu gente no compite fuera sin que se lo permitas. */
let p: Partida, c: Ctx, k: Competencia, mios: string[]
const peticion = (): Propuesta => c.m.cia.bandeja.find((x) => x.tipo === 'permiso' && datosPermiso(x).k === k.id)!
beforeEach(async () => {
  p = await partida(9, { dinero: 3e7, estrellas: 3 })
  const base = p.ctx()
  mios = [...base.gente].sort((a, b) => b.nivel - a.nivel).slice(0, 12).map((f) => f.id)
  c = { ...base, enMisLigas: (id) => (mios.includes(id) ? 'fms_espana' : null) }
  c.m.cia.bandeja = []
  k = c.m.comps.find((x) => x.nombre === 'God Level Individual')!
  k.hist = []
  programar(c, k, 120)
})

describe('permiso para competir fuera', () => {
  it('si no contestas o dices que no, nadie tuyo entra en el cartel', () => {
    pedirPermisos(c, k, k.ed!)
    expect(datosPermiso(peticion()).ids.length).toBeGreaterThan(0)
    expect(responderPropuesta(c, peticion().id, false).ok).toBe(true)
    abrirConvocatoria(c, k)
    expect(k.ed!.parts.length).toBeGreaterThan(0)
    expect(k.ed!.parts.filter((id) => mios.includes(id))).toEqual([])
  })
  it('van justo las personas que dejas ir', () => {
    pedirPermisos(c, k, k.ed!)
    const x = peticion(), [queda, ...van] = datosPermiso(x).ids
    expect(alternarEnPeticion(c, x.id, queda!).ok).toBe(true)
    expect(responderPropuesta(c, x.id, true).ok).toBe(true)
    abrirConvocatoria(c, k)
    expect(k.ed!.parts.filter((id) => mios.includes(id)).sort()).toEqual([...van].sort())
  })
  it('con permiso fijo no se pregunta, y se puede retirar', () => {
    const [id] = mios as [string], f = c.persona(id)!, q = c.m.carreras[id]!
    expect(responder(c, k, f, q)).toMatchObject({ imposible: true, motivo: 'no tiene tu permiso' })
    expect(cambiarPermiso(c, id).ok).toBe(true)
    expect(conPermiso(c, id)).toBe(true)
    pedirPermisos(c, k, k.ed!)
    expect(datosPermiso(peticion()).ids).not.toContain(id)
    cambiarPermiso(c, id)
    expect(conPermiso(c, id)).toBe(false)
  })
  it('a Red Bull se va por clasificación, sin pedirte nada', () => {
    const rb = c.m.comps.find((x) => x.enlace === 'rb_int')!, id = mios[0]!
    expect(responder(c, rb, c.persona(id)!, c.m.carreras[id]!).motivo).not.toBe('no tiene tu permiso')
  })
  it('en dos temporadas enteras sin contestar, nadie de tus ligas aparece fuera ni en las under', () => {
    const fuera = new Set<string>()
    const mirar = (): void => {
      const s = p.g.cur(), liga = new Set<string>(s.leagues.fms_espana.competitors)
      for (const x of p.m().comps) if (x.ed?.convocada && !x.enlace) for (const id of x.ed.parts) if (liga.has(id)) fuera.add(`${x.nombre} ${id}`)
      for (const e of s.under ?? []) if (e.played) for (const id of e.participants ?? (e.battles ?? []).flatMap((b: { a: string; b: string }) => [b.a, b.b])) if (liga.has(id)) fuera.add(`${e.key} ${id}`)
    }
    for (let i = 0; i < 2; i++) p.temporada(['fms_espana'], mirar)
    expect([...fuera]).toEqual([])
  }, 60_000)
})
