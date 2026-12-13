import { beforeEach, describe, expect, it } from 'vitest'
import { cambiarObjetivo, mesObjetivos, premioDe, progreso, revisarObjetivos } from '../../src/mundo/objetivos'
import type { Ctx, Objetivo } from '../../src/mundo/tipos'
import { partida } from './apoyo'

/** Los objetivos son opcionales: solo suman. */
let c: Ctx
const abiertos = (): Objetivo[] => c.m.cia.objetivos.filter((o) => !o.estado)
beforeEach(async () => { c = (await partida(11, { dinero: 2e6 })).ctx() })

describe('objetivos', () => {
  it('cumplir uno da puntos y algo de dinero, una sola vez', () => {
    const o = abiertos()[0]!, premio = premioDe(c, o), { money, reputation } = c.empresa
    o.meta = progreso(c, o)
    revisarObjetivos(c); revisarObjetivos(c)
    expect(o.estado).toBe('cumplido')
    expect(c.empresa.reputation).toBe(reputation + premio.puntos)
    expect(c.empresa.money).toBe(money + premio.dinero)
    expect(c.m.cia.libro.at(-1)!.in.objetivos).toBe(premio.dinero)
  })
  it('el dinero es una ayuda: nunca resuelve la temporada', () => {
    for (const stars of [0, 5]) { c.empresa.stars = stars; for (const o of abiertos()) { const { dinero } = premioDe(c, o); expect(dinero).toBeGreaterThan(0); expect(dinero).toBeLessThanOrEqual(55000) } }
  })
  it('no hacerlos no cuesta nada y nunca caducan', () => {
    const antes = abiertos().map((o) => o.id), { money, reputation } = c.empresa, { prest } = c.m.cia
    for (const o of abiertos()) o.meta = 1e9
    c.m.abs += 366 * 6
    mesObjetivos(c)
    expect(abiertos().map((o) => o.id)).toEqual(antes)
    expect([c.empresa.money, c.empresa.reputation, c.m.cia.prest]).toEqual([money, reputation, prest])
  })
  it('se puede cambiar por otro de distinto tipo sin coste', () => {
    const o = abiertos()[0]!, n = abiertos().length, { money } = c.empresa
    const r = cambiarObjetivo(c, o.id)
    expect(r.ok).toBe(true)
    expect(abiertos()).toHaveLength(n)
    expect(abiertos().some((x) => x.id === o.id || x.tipo === o.tipo)).toBe(false)
    expect(new Set(abiertos().map((x) => x.tipo)).size).toBe(n)
    expect(c.empresa.money).toBe(money)
    expect(cambiarObjetivo(c, o.id).ok).toBe(false)
  })
  it('una partida guardada con objetivos del formato anterior sigue funcionando', () => {
    c.m.cia.objetivos.push({ ...abiertos()[0]!, id: 'viejo', estado: 'fallado', vence: 1 } as unknown as Objetivo)
    mesObjetivos(c)
    expect(c.m.cia.objetivos.some((o) => o.id === 'viejo')).toBe(false)
    expect(abiertos().length).toBeGreaterThan(0)
  })
})
