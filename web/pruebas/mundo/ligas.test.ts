import { describe, expect, it } from 'vitest'
import { partida } from './apoyo'

/** Tus competencias son las FMS, y World Series e Internacional están por encima de todo. */
const CUATRO = ['fms_espana', 'fms_argentina', 'fms_mexico', 'fms_chile']
const L = () => import('../../src/mundo/ligas')

describe('tus FMS', () => {
  it('salen en tu compañía en cuanto las activas y se van si las quitas', async () => {
    const p = await partida(5, { dinero: 2e6 }), { misFms } = await L()
    const claves = (): (string | undefined)[] => misFms(p.ctx()).map((k) => k.enlace)
    expect(claves()).toEqual(['fms_espana'])
    p.g.toggleLeague('fms_espana')
    expect(claves()).toEqual([])
    p.g.toggleLeague('fms_mexico')
    expect(claves()).toEqual(['fms_mexico'])
  })
  it('mejorar la producción cuesta, sube y pide esperar; sin la liga activa no se puede', async () => {
    const p = await partida(5, { dinero: 2e6 }), { misFms, mejorarProduccion, costoMejora } = await L()
    expect(mejorarProduccion(p.ctx(), 'nada').ok).toBe(false)
    const c = p.ctx(), k = misFms(c)[0]!, antes = k.prod, caja = c.empresa.money, costo = costoMejora(k)
    expect(mejorarProduccion(c, k.id).ok).toBe(true)
    expect(k.prod).toBeGreaterThan(antes)
    expect(c.empresa.money).toBe(caja - costo)
    expect(mejorarProduccion(c, k.id).ok).toBe(false)
    k.mejora = undefined; c.empresa.money = 10
    expect(mejorarProduccion(c, k.id).ok).toBe(false)
  })
  it('una temporada deja público, cuentas y merchandising', async () => {
    const p = await partida(9, { dinero: 2e6 }), { balance } = await import('../../src/mundo/finanzas')
    p.temporada()
    const c = p.ctx(), h = c.m.comps.find((k) => k.enlace === 'fms_espana')!.hist
    expect(h).toHaveLength(1)
    expect(h[0]!.asist).toBeGreaterThan(5000)
    expect(h[0]!.saldo).not.toBe(0)
    expect(balance(c.m.cia.libro).in.merchandising).toBeGreaterThan(0)
  })
})

describe('la cima', () => {
  it('cada puerta pide lo suyo: ligas para el Internacional y estrellas para World Series', async () => {
    const p = await partida(5, { dinero: 5e6, estrellas: 3 }), { puertasElite } = await L()
    for (const k of CUATRO.slice(1, 3)) p.g.toggleLeague(k)
    const antes = puertasElite(p.ctx())
    expect(antes.map((x) => x.abierta)).toEqual([false, false])
    expect(antes.map((x) => x.hay)).toEqual([3, 3])
    p.g.toggleLeague(CUATRO[3]!)
    p.g.state.company.stars = 5
    expect(puertasElite(p.ctx()).map((x) => x.abierta)).toEqual([true, true])
  })
  it('con todo activo, World Series e Internacional son GOD y pesan más que cualquier liga nacional', async () => {
    const p = await partida(13, { dinero: 3e7, estrellas: 5 }), { esElite } = await import('../../src/mundo/nucleo')
    for (let i = 0; i < 3; i++) {
      p.g.state.company.money = 3e7; p.g.state.company.stars = 5
      for (const k of CUATRO) if (!p.g.cur().activeKeys.includes(k)) p.g.toggleLeague(k)
      if (!p.g.cur().intlEnabled) p.g.toggleIntl()
      p.g.setIntlSede(p.g.SEDES.find((x: string) => !p.g.fmsSedeBlocked().includes(x)))
      p.temporada([...CUATRO, 'fms_ws'])
    }
    const c = p.ctx(), mias = c.m.comps.filter((k) => k.propia), cima = mias.filter(esElite), base = mias.filter((k) => !esElite(k))
    expect(cima).toHaveLength(2)
    expect(base).toHaveLength(4)
    for (const k of cima) { expect(k.tier, k.nombre).toBe('GOD'); expect(k.hist, k.nombre).toHaveLength(3) }
    expect(Math.min(...cima.map((k) => k.prest))).toBeGreaterThan(Math.max(...base.map((k) => k.prest)))
    for (const k of base) expect(k.tier).not.toBe('GOD')
    const titulo = (id: string): number => Math.max(...Object.values(c.m.carreras).flatMap((q) => q.hitos.filter((h) => h.tipo === 'titulo' && h.c === id).map((h) => h.peso ?? 0)))
    expect(Math.min(...cima.map((k) => titulo(k.id)))).toBeGreaterThan(Math.max(...base.map((k) => titulo(k.id))))
  }, 120_000)
})
