import { describe, expect, it } from 'vitest'
import type { Mundo } from '../../src/mundo/tipos'
import { orgsVivas, partida, vivas, type Partida } from './apoyo'
import { jugador } from './jugador'

/** Partidas largas: el mundo tiene que seguir vivo y en equilibrio sin que nadie lo toque. */
const ordenados = (l: number[]): number[] => [...l].sort((a, b) => a - b)
const mediana = (l: number[]): number => ordenados(l)[Math.floor(l.length / 2)]!
const correr = (p: Partida, n: number): void => { for (let i = 0; i < n; i++) { p.g.state.company.money = 3e7; p.temporada(['fms_espana', 'fms_argentina']) } }

function enEquilibrio(p: Partida): void {
  const m = p.m(), comps = vivas(m), u = m.pulso.at(-1)!
  const niveles = p.gente().map((f) => f.nivel), famas = p.gente().map((f) => f.fama)
  // gente: ni desierto ni masificación, con estrellas arriba y sin que todo el mundo sea élite
  expect(u.activos).toBeGreaterThan(400); expect(u.activos).toBeLessThan(580)
  expect(mediana(niveles)).toBeGreaterThan(58); expect(mediana(niveles)).toBeLessThan(80)
  expect(niveles.filter((n) => n >= 88).length).toBeGreaterThan(8); expect(niveles.filter((n) => n >= 88).length).toBeLessThan(110)
  expect(Math.max(...famas)).toBeGreaterThan(90); expect(mediana(famas)).toBeGreaterThan(40)
  // competencias: pocas arriba, muchas abajo
  const [god, s, a, b, d] = u.tiers.split('/').map(Number) as [number, number, number, number, number]
  expect(god).toBeGreaterThan(0); expect(god).toBeLessThan(5); expect(s).toBeLessThan(14); expect(a + b + d).toBeGreaterThan(god + s)
  expect(comps.length).toBeGreaterThan(28); expect(comps.length).toBeLessThan(70)
  // organizaciones: ni todas arruinadas ni todas millonarias
  const caja = orgsVivas(m).map((o) => o.caja)
  expect(orgsVivas(m).length).toBeGreaterThan(11); expect(mediana(caja)).toBeGreaterThan(40000); expect(mediana(caja)).toBeLessThan(1.5e6)
  for (const k of comps) for (const v of [k.prest, k.pop, k.cred, k.prod, k.bolsa]) expect(Number.isFinite(v), `${k.nombre} ${JSON.stringify([k.prest, k.pop, k.cred, k.prod, k.bolsa])}`).toBe(true)
}
/** Títulos seguidos de la misma persona en la misma competencia. */
const racha = (m: Mundo): number => Math.max(0, ...m.comps.filter((k) => k.formato !== 'cartelera').map((k) => { let max = 0, n = 0, ult: string | undefined; for (const h of k.hist) { n = h.camp && h.camp === ult ? n + 1 : 1; ult = h.camp; max = Math.max(max, n) } return max }))

describe('partidas largas', () => {
  it('la misma semilla da el mismo mundo y otra da otro', async () => {
    const huella = async (semilla: number): Promise<string> => { const p = await partida(semilla, { dinero: 3e7 }); correr(p, 2); return JSON.stringify([p.m().comps.map((k) => [k.nombre, k.prest, k.hist]), p.m().orgs.map((o) => [o.nombre, Math.round(o.caja)])]) }
    const a = await huella(3)
    expect(await huella(3)).toBe(a)
    expect(await huella(4)).not.toBe(a)
  }, 120_000)

  it('5 temporadas: el mundo se mueve solo', async () => {
    const p = await partida(41, { dinero: 3e7, estrellas: 3 })
    const antes = p.m().comps.map((k) => k.id)
    correr(p, 5)
    enEquilibrio(p)
    const m = p.m()
    expect(m.comps.some((k) => !antes.includes(k.id))).toBe(true) // nacen competencias nuevas
    expect(m.salon.length).toBeGreaterThan(0)
    expect(m.noticias.length + m.archivo.length).toBeGreaterThan(200)
    // nadie se queda parado: las organizaciones juegan sus eventos casi siempre
    const jugables = vivas(m).filter((k) => k.hist.length || k.fundada < m.inicio + 4)
    expect(jugables.filter((k) => (k.hist.at(-1)?.a ?? 0) >= m.pulso.at(-1)!.a - 1).length / jugables.length).toBeGreaterThan(0.8)
  }, 120_000)

  it('10 temporadas con alguien al mando: se puede crecer sin que sea un paseo', async () => {
    const p = await partida(7, { dinero: 3e5, estrellas: 2 }), j = await jugador(p)
    const { misFms } = await import('../../src/mundo/ligas'), { balance } = await import('../../src/mundo/finanzas')
    const inicial = p.m().cia.prest
    for (let i = 0; i < 10; i++) { p.g.state.company.money = Math.max(3e5, p.g.state.company.money); delete p.g.state.company.lost; p.temporada(['fms_espana'], j.turno, j.pretemporada) }
    const c = p.ctx(), { cia } = c.m
    expect(cia.prest).toBeGreaterThan(inicial + 8)
    expect(cia.prest).toBeLessThan(90)
    const [liga] = misFms(c)
    expect(liga!.hist).toHaveLength(10)
    expect(liga!.prod).toBeGreaterThan(62) // invertir en producción se nota
    expect(liga!.tier).not.toBe('GOD') // una liga nacional, por buena que sea, no llega a la cima
    // lo que recomienda el equipo siempre se puede hacer; una reunión o un trato, eso sí, dependen también de la otra parte
    expect(j.fallos.filter((x) => !x.startsWith('Reunión') && !x.includes('dice que no'))).toEqual([])
    expect(cia.objetivos.length).toBeLessThan(20)
    // el dinero ni se crea solo ni desaparece sin fin (el libro incluye la liga, que aquí juega con la plantilla más barata y pierde)
    const anual = balance(cia.libro.filter((x) => x.a >= c.anio - 3)).saldo / 3
    expect(anual).toBeGreaterThan(-400000); expect(anual).toBeLessThan(600000)
    enEquilibrio(p)
  }, 180_000)

  it('20 temporadas: relevo generacional, historia y guardado de tamaño razonable', async () => {
    const p = await partida(23, { dinero: 3e7, estrellas: 3 })
    const primeros = new Set(p.gente().map((f) => f.id))
    correr(p, 20)
    enEquilibrio(p)
    const m = p.m()
    for (const x of m.pulso) { expect(x.debuts, `debuts ${x.a}`).toBeGreaterThan(4); expect(x.retiros, `retiros ${x.a}`).toBeLessThan(80) }
    expect(p.gente().filter((f) => !primeros.has(f.id)).length).toBeGreaterThan(150)
    expect(m.comps.filter((k) => !k.activa).length).toBeGreaterThan(0) // también se cae alguna
    expect(new Set(m.rankings.map((r) => r.top[0]![0])).size).toBeGreaterThan(2) // no manda siempre la misma persona
    expect(racha(m)).toBeLessThan(8)
    expect(JSON.stringify(m).length / 1024).toBeLessThan(4096)
  }, 300_000)
})
