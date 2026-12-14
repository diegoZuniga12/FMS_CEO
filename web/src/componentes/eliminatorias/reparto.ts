import type { Batalla } from '../../tipos'

export type Lado = 'izq' | 'der'
export interface Columna { nombre: string; lado: Lado; semis: boolean; cruces: Batalla[] }
export interface Reparto { izquierda: Columna[]; derecha: Columna[]; final: Batalla | undefined }

/** De la última ronda antes de la final hacia atrás. */
const NOMBRES = ['Semifinal', 'Cuartos', 'Octavos']

/** Parte el cuadro por la mitad para que las dos ramas se junten en la final. */
export function repartir(rondas: readonly Batalla[][]): Reparto {
  const previas = rondas.slice(0, -1)
  const columna = (cruces: Batalla[], i: number, lado: Lado): Columna => {
    const hastaFinal = previas.length - 1 - i
    const medio = cruces.length / 2
    return {
      nombre: NOMBRES[hastaFinal] ?? `Ronda ${i + 1}`,
      lado,
      semis: hastaFinal === 0,
      cruces: lado === 'izq' ? cruces.slice(0, medio) : cruces.slice(medio),
    }
  }
  return {
    izquierda: previas.map((r, i) => columna(r, i, 'izq')),
    derecha: previas.map((r, i) => columna(r, i, 'der')).reverse(),
    final: rondas.at(-1)?.[0],
  }
}
