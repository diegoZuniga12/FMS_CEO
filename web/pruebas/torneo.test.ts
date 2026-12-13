import { describe, expect, test } from 'vitest'
import { anchoCuadro, combates, cuadroFinal, lineas, posicion, salida } from '../src/componentes/shows/torneo/cuadro'
import type { Batalla, Eliminatoria } from '../src/tipos'

/** Torneo en el que siempre gana el primero de cada cruce. */
function torneo(plazas: 8 | 16): Eliminatoria & { order: string[] } {
  const batalla = (a: string, b: string): Batalla => ({ a, b, result: { winner: a, loser: b } }) as Batalla
  const order = Array.from({ length: plazas }, (_, i) => `f${i}`)
  const rounds: Batalla[][] = []
  let vivos = order
  while (vivos.length > 1) {
    const ronda = Array.from({ length: vivos.length / 2 }, (_, i) => batalla(vivos[2 * i]!, vivos[2 * i + 1]!))
    rounds.push(ronda)
    vivos = ronda.map((m) => m.a)
  }
  const [s1, s2] = rounds.at(-2)!
  return { order, champion: vivos[0], bracket: { rounds, third: batalla(s1!.b!, s2!.b!) } } as Eliminatoria & { order: string[] }
}

describe.each([[16, false], [8, true]] as const)('cuadro de %i', (plazas, ocho) => {
  const ev = torneo(plazas)

  test('cada participante sale en un hueco distinto y dentro del dibujo', () => {
    const sitios = ev.order.map((_, i) => posicion(salida(i, ocho), ocho))
    expect(new Set(sitios.map(({ x, y }) => `${x},${y}`)).size).toBe(plazas)
    expect(Math.min(...sitios.map((s) => s.x))).toBe(0)
    expect(Math.max(...sitios.map((s) => s.x)) + 128).toBe(anchoCuadro(ocho))
  })

  test('los combates van en orden y el tercer puesto es antes que la final', () => {
    const lista = combates(ev, ocho)
    expect(lista).toHaveLength(plazas)
    expect(lista.slice(-2).map((c) => [c.a, c.b])).toEqual([['tA', 'tB'], ['fA', 'fB']])
  })

  test('cada uno llega a su combate desde el anterior', () => {
    const donde = new Map(ev.order.map((id, i) => [id, salida(i, ocho)]))
    for (const c of combates(ev, ocho)) {
      expect([donde.get(c.m.a), donde.get(c.m.b!)]).toEqual([c.a, c.b])
      if (c.gana) donde.set(c.m.result!.winner, c.gana)
      if (c.pierde) donde.set(c.m.result!.loser!, c.pierde)
    }
    expect(donde.get(ev.champion!)).toBe('c')
  })

  test('el cuadro terminado tiene un campeón y un bronce', () => {
    const final = cuadroFinal(ev, ocho)
    expect(final.filter((f) => f.clases.includes('champ')).map((f) => f.id)).toEqual([ev.champion])
    expect(final.filter((f) => f.clases.includes('bronze')).map((f) => f.id)).toEqual([ev.bracket!.third.result!.winner])
    expect(final.filter((f) => f.clases.includes('lost'))).toHaveLength(plazas)
  })

  test('cada hueco antes de la final tiene su línea', () => {
    expect(lineas(ocho).match(/M/g)).toHaveLength(2 * plazas - 4)
  })
})
