import { beforeAll, describe, expect, it } from 'vitest'
import type { Competencia, Ctx, Edicion } from '../../src/mundo/tipos'
import { partida, vivas, type Partida } from './apoyo'

/** Las reglas sueltas: que cada cifra responda a lo que dice que responde. */
let p: Partida, c: Ctx
beforeAll(async () => { p = await partida(5, { dinero: 3e7 }); c = p.ctx() })
const gente = (): Ctx['gente'] => [...c.gente].sort((a, b) => b.nivel - a.nivel)

describe('batallas', () => {
  it('quien es mejor gana casi siempre, pero no siempre', async () => {
    const { batalla } = await import('../../src/mundo/batalla')
    const l = gente(), a = l[10]!.id, b = l[200]!.id
    let gana = 0
    for (let i = 0; i < 400; i++) if (batalla(c, a, b, { ident: 'profesional', ronda: 'Cruce', jueces: [], presion: 0.4 }).w === a) gana++
    expect(gana).toBeGreaterThan(290)
    expect(gana).toBeLessThan(400)
  })
})
describe('público y cuentas', () => {
  const base = (k: Competencia, parts: string[]) => ({ comp: k, ciudad: 'Madrid', mes: 5, parts, entrada: 15, marketing: 3000, produccion: 50 })
  it('mejor cartel, más promoción y entrada más barata traen más gente, y los factores lo explican', async () => {
    const { demanda } = await import('../../src/mundo/publico')
    const k = vivas(c.m).find((x) => x.tier === 'B')!
    const fama = [...c.gente].sort((a, b) => b.fama - a.fama), top = fama.slice(0, 8).map((f) => f.id), flojo = fama.slice(-8).map((f) => f.id)
    const x = demanda(c, base(k, top))
    expect(x.personas).toBeGreaterThan(demanda(c, base(k, flojo)).personas)
    expect(demanda(c, { ...base(k, top), marketing: 20000 }).personas).toBeGreaterThan(x.personas)
    expect(demanda(c, { ...base(k, top), entrada: 40 }).personas).toBeLessThan(x.personas)
    expect(x.factores.length).toBeGreaterThan(4)
  })
  it('la promoción rinde cada vez menos', async () => {
    const { eficaciaMarketing } = await import('../../src/mundo/publico')
    expect(eficaciaMarketing(20000, 50) - eficaciaMarketing(10000, 50)).toBeLessThan(eficaciaMarketing(10000, 50) - eficaciaMarketing(0, 50))
  })
})
describe('rankings', () => {
  it('cada puesto es la suma de sus partes', async () => {
    const { rankingActual, rankingLegado } = await import('../../src/mundo/rankings')
    for (const l of [rankingActual(c), rankingLegado(c, 40)]) for (const x of l.slice(0, 40)) expect(x.partes.reduce((a, q) => a + q.v, 0)).toBeCloseTo(x.pts, 0)
  })
  it('el ranking actual y el histórico no son la misma lista', async () => {
    const { rankingActual, rankingLegado } = await import('../../src/mundo/rankings')
    expect(rankingActual(c).slice(0, 10).map((x) => x.id)).not.toEqual(rankingLegado(c, 10).map((x) => x.id))
  })
  it('quien se retira sale del ranking actual pero conserva su legado', async () => {
    const { rankingActual, legado } = await import('../../src/mundo/rankings')
    p.temporada()
    const r = p.ctx(), f = r.retirados.sort((a, b) => b.fama - a.fama)[0]!, k = r.m.carreras[f.id]!
    expect(rankingActual(r).some((x) => x.id === f.id)).toBe(false)
    expect(legado(f, k).pts).toBeGreaterThanOrEqual(k.base)
    expect(k.retiro!.motivo.length).toBeGreaterThan(3)
  })
})
describe('carreras', () => {
  it('el nivel sale siempre de los atributos', async () => {
    const { nivelDe } = await import('../../src/mundo/carreras')
    for (const f of p.ctx().gente) expect(Math.abs(nivelDe(p.m().carreras[f.id]!.at) - f.nivel), f.name).toBeLessThan(1.6)
  })
})
describe('medios', () => {
  it('cada reacción dice de qué viene y habla de algo que ha pasado', () => {
    const r = p.ctx()
    expect(r.m.reacciones.length).toBeGreaterThan(0)
    for (const x of r.m.reacciones) { expect(x.por.length).toBeGreaterThan(3); expect(!!x.f || !!x.c).toBe(true) }
  })
})
describe('invitaciones', () => {
  it('ni exclusivas de otros ni menores de edad del torneo equivocado', async () => {
    const { permitido } = await import('../../src/mundo/invitaciones')
    const k = vivas(c.m).find((x) => x.pais && x.formato !== 'equipos')!
    const fuera = c.gente.find((f) => f.country !== k.pais)!
    const dentro = c.gente.find((f) => f.country === k.pais && !f.exclusivo)
    expect(permitido(k, fuera)).toBe(false)
    if (dentro) expect(permitido(k, dentro)).toBe(true)
  })
})
describe('prestigio', () => {
  it('una competencia que no se celebra baja, y deja escrito por qué', async () => {
    const { cerrarPrestigio } = await import('../../src/mundo/cierre')
    const k = structuredClone(vivas(c.m).sort((a, b) => b.prest - a.prest)[3]!), antes = k.prest
    k.ed = { ...(k.ed as Edicion), fin: true, cancelada: 'prueba' } as Edicion
    cerrarPrestigio(c, k)
    expect(k.prest).toBeLessThan(antes)
    expect(k.causas.join()).toContain('No se celebró')
  })
})
