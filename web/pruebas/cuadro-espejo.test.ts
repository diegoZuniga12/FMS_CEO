import { describe, expect, test } from 'vitest'
import { repartir } from '../src/componentes/eliminatorias/reparto'
import type { Batalla } from '../src/tipos'

const ronda = (nombre: string, cruces: number): Batalla[] => Array.from({ length: cruces }, (_, i) => ({ a: `${nombre}${i}`, b: null }) as unknown as Batalla)
const quienes = (cruces: Batalla[]): string[] => cruces.map((m) => m.a)

describe('cuadro de eliminatorias en espejo', () => {
  test('con dieciséis, cada mitad lleva sus octavos, cuartos y semifinal', () => {
    const { izquierda, derecha, final } = repartir([ronda('o', 8), ronda('q', 4), ronda('s', 2), ronda('f', 1)])
    expect(izquierda.map((c) => c.nombre)).toEqual(['Octavos', 'Cuartos', 'Semifinal'])
    expect(derecha.map((c) => c.nombre)).toEqual(['Semifinal', 'Cuartos', 'Octavos'])
    expect(quienes(izquierda[0]!.cruces)).toEqual(['o0', 'o1', 'o2', 'o3'])
    expect(quienes(derecha[2]!.cruces)).toEqual(['o4', 'o5', 'o6', 'o7'])
    expect(quienes(izquierda[2]!.cruces)).toEqual(['s0'])
    expect(quienes(derecha[0]!.cruces)).toEqual(['s1'])
    expect(final?.a).toBe('f0')
  })

  test('con ocho empieza en cuartos', () => {
    const { izquierda } = repartir([ronda('q', 4), ronda('s', 2), ronda('f', 1)])
    expect(izquierda.map((c) => [c.nombre, c.semis])).toEqual([['Cuartos', false], ['Semifinal', true]])
  })

  test('sin cuadro no hay columnas ni final', () => {
    expect(repartir([])).toEqual({ izquierda: [], derecha: [], final: undefined })
  })
})
