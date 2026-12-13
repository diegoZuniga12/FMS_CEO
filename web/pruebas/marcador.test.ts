import { beforeEach, describe, expect, test } from 'vitest'
import type { Batalla, Liga } from '../src/tipos'
import { cargarJuego, type Juego } from './juego'

let g: Juego
let L: Liga
let datos: typeof import('../src/componentes/shows/jornada/datos')

// juega la primera jornada de una liga
beforeEach(async () => {
  g = await cargarJuego(7)
  datos = await import('../src/componentes/shows/jornada/datos')
  g.crearPartida('FMS')
  const nombres = g.state.freestylers.slice(0, 10).map((f: { id: string }) => f.id)
  L = g.cur().leagues.fms_espana
  L.rounds = [Array.from({ length: 5 }, (_, i): Batalla => {
    const m = { a: nombres[2 * i], b: nombres[2 * i + 1] } as Batalla
    g.simulateFMSBattle(m)
    return m
  })]
})

describe('jornada', () => {
  test('el marcador suma lo mismo que el PTB de la batalla', () => {
    for (const m of L.rounds[0]!) {
      const { rondas } = datos.marcadorDe(m)
      const suma = [0, 1].map((lado) => rondas.reduce((n, r) => n + r.ptb[lado]!, 0))
      expect(suma).toEqual(g.ptbOf(m))
    }
  })

  test('para cada uno cuentan tres de los cinco jueces', () => {
    const { totales } = datos.marcadorDe(L.rounds[0]![0]!)
    expect([0, 1].map((lado) => totales.filter((t) => t.cuenta[lado]).length)).toEqual([3, 3])
  })
})
