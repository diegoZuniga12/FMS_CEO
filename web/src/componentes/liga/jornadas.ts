import { nJ } from '../../juego/simulacion/ligas.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { Liga } from '../../tipos'
import { estado } from '../../vue/juego'

/** La jornada que se está mirando: la elegida con las flechas o, si no, la última jugada. */
export function jornadaVista(L: Liga, clave: string): number {
  const elegida: number | null | undefined = estado().ui[`jnav_${clave}`]
  return elegida ?? Math.max(0, Math.min(nJ(clave) - 1, L.played - 1))
}

export function verJornada(clave: string, j: number): void {
  estado().ui[`jnav_${clave}`] = j
  render()
}
