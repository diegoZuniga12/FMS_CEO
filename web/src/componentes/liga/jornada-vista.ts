import { nJ } from '../../juego/simulacion/ligas.js'
import type { Liga } from '../../tipos'
import { estado } from '../../vue/juego'

/** La próxima jornada espera a que elijas sus cruces. */
export const faltaElegir = (L: Liga): boolean => !!L.manual && !L.finished && !L.confirmed?.[L.played]

/** La jornada que se está mirando: la elegida en las casillas o, si no, la que espera tus cruces o la última jugada. */
export function jornadaVista(L: Liga, clave: string): number {
  const elegida: number | null | undefined = estado().ui[`jnav_${clave}`]
  return elegida ?? (faltaElegir(L) ? L.played : Math.max(0, Math.min(nJ(clave) - 1, L.played - 1)))
}
