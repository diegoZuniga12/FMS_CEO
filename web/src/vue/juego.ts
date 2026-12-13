import { computed, shallowRef, type ComputedRef } from 'vue'
import { cur, fby, state } from '../juego/nucleo/estado.js'
import type { Empresa, Estado, Freestyler, Temporada } from '../tipos'

/**
 * El estado del juego son objetos normales, no reactivos: la simulación los cambia miles de veces
 * por segundo. Cuando hay algo que enseñar, el juego llama a render() y eso suma uno a `pintada`.
 */
const pintada = shallowRef(0)

export function repintar(): void {
  pintada.value++
}

/**
 * Lee del juego lo que necesita un componente y lo vuelve a leer en cada render().
 * Todo lo que se enseñe del estado tiene que pasar por aquí; si no, se quedaría viejo.
 */
export function useJuego<T>(leer: () => T): ComputedRef<T> {
  return computed(() => {
    void pintada.value
    return leer()
  })
}

export const estado = (): Estado => state as unknown as Estado
export const temporada = (): Temporada => cur() as unknown as Temporada

/** Una temporada por su número, también las ya terminadas. */
export function temporadaNum(num: number): Temporada {
  const s = estado().seasons.find((x) => x.number === num)
  if (!s) throw new Error(`No existe la temporada ${num}`)
  return s
}

export const freestyler = (id: string): Freestyler => fby(id) as unknown as Freestyler

/** La empresa, en pantallas que solo existen con una partida abierta. */
export function empresa(): Empresa {
  const { company } = estado()
  if (!company) throw new Error('No hay ninguna partida abierta')
  return company
}
