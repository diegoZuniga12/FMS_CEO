import { beforeEach, describe, expect, it } from 'vitest'
import { ofertaBase, ofrecer } from '../../src/mundo/contratos'
import { abrirConvocatoria, programar } from '../../src/mundo/competencias'
import { responderPropuesta } from '../../src/mundo/compania'
import { conPermiso } from '../../src/mundo/invitaciones'
import { cambiarPermiso, cesion, cesionDe, datosPermiso, pedirPermisos } from '../../src/mundo/permisos'
import { aprender } from '../../src/mundo/progreso'
import { semanaSalidas } from '../../src/mundo/salidas'
import type { Competencia, Contrato, Ctx } from '../../src/mundo/tipos'
import { partida, type Partida } from './apoyo'

/** Tus talentos compiten aunque nadie les llame, y las competencias grandes pagan por llevárselos. */
let p: Partida, c: Ctx, x: Contrato
beforeEach(async () => {
  p = await partida(9, { dinero: 3e7, estrellas: 3 })
  c = p.ctx()
  for (const f of c.gente.filter((y) => y.country === 'España' && y.nivel > 60 && y.nivel < 76)) {
    const o = ofertaBase(c, f.id, 'desarrollo')
    if (ofrecer(c, f.id, { ...o, mensual: o.mensual * 3 }).ok) break
  }
  x = c.m.cia.contratos[0]!
})

describe('tus talentos salen solos a unders', () => {
  it('quien lleva semanas parado compite, y no repite hasta que descansa', () => {
    const k = c.m.carreras[x.f]!
    semanaSalidas(c)
    const jugadas = k.t.b
    expect(jugadas).toBeGreaterThan(0)
    expect(x.salida?.txt).toContain('under de')
    semanaSalidas(c)
    expect(k.t.b).toBe(jugadas)
  })
  it('en pausa no sale, y al quitarla vuelve a salir', () => {
    const k = c.m.carreras[x.f]!
    expect(cambiarPermiso(c, x.f).ok).toBe(true)
    expect(conPermiso(c, x.f)).toBe(false)
    semanaSalidas(c)
    expect(k.t.b).toBe(0)
    cambiarPermiso(c, x.f)
    semanaSalidas(c)
    expect(k.t.b).toBeGreaterThan(0)
  })
  it('quien ya juega en una de tus ligas no se va de unders', () => {
    semanaSalidas({ ...c, enMisLigas: () => 'fms_espana' })
    expect(c.m.carreras[x.f]!.t.b).toBe(0)
  })
  it('cada victoria suma un poco, y en racha suma más', () => {
    const f = c.persona(x.f)!, k = c.m.carreras[x.f]!, rival = c.gente.find((y) => y.id !== f.id)!
    const total = (): number => Object.values(k.at).reduce((a, n) => a + n, 0)
    const gana = (racha: number): number => { const antes = total(); k.t.racha = racha; for (let i = 0; i < 10; i++) aprender(c, f, rival, 'C', 0); return total() - antes }
    k.pot = 99
    const suelta = gana(1), enRacha = gana(6)
    expect(suelta).toBeGreaterThan(0)
    expect(enRacha).toBeGreaterThan(suelta)
  })
  it('en un año entero compite de sobra y sube unos puntos, no veinte', () => {
    const f = c.persona(x.f)!, antes = f.nivel
    let batallas = 0
    p.temporada(['fms_argentina'], () => { batallas = Math.max(batallas, c.m.carreras[f.id]!.t.b) })
    expect(batallas).toBeGreaterThan(12)
    expect(Math.abs(f.nivel - antes)).toBeLessThan(12)
  }, 60_000)
})

describe('las competencias grandes te piden a tu gente', () => {
  const abrir = (nombre: string): Competencia => { const k = c.m.comps.find((y) => y.nombre === nombre)!; k.hist = []; c.m.cia.bandeja = []; programar(c, k, 120); return k }
  it('pagan por cada persona que cedes, y con ella crecen', () => {
    const mejores = [...c.gente].sort((a, b) => b.nivel - a.nivel).slice(0, 12).map((f) => f.id)
    c = { ...c, enMisLigas: (id) => (mejores.includes(id) ? 'fms_espana' : null) }
    const k = abrir('God Level Individual')
    pedirPermisos(c, k, k.ed!)
    const y = c.m.cia.bandeja.find((z) => z.tipo === 'permiso')!, d = datosPermiso(y), paga = cesionDe(c, d), [dinero, pop] = [c.empresa.money, k.pop]
    expect(paga).toBe(d.ids.reduce((a, id) => a + cesion(c, k, id), 0))
    expect(responderPropuesta(c, y.id, true).ok).toBe(true)
    expect(c.empresa.money).toBe(dinero + paga)
    expect(k.pop).toBeGreaterThan(pop)
  })
  it('las pequeñas no te molestan: quien representas va si quiere', () => {
    const chica = c.m.comps.find((k) => k.activa && !k.enlace && ['B', 'C'].includes(k.tier))!
    const k = abrir(chica.nombre)
    pedirPermisos(c, k, k.ed!)
    expect(c.m.cia.bandeja).toEqual([])
    abrirConvocatoria(c, k)
    expect(k.ed!.parts.length).toBeGreaterThan(0)
  })
})
