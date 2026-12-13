import { isWS } from '../../juego/datos/constantes.js'
import { nJ } from '../../juego/simulacion/ligas.js'
import { venueMap, venueSel, venueZone } from '../../juego/simulacion/sedes.js'
import { temporada } from '../../vue/juego'

export interface Zona { id: string; c: string; n: string; d: string; x: number; y: number; dot?: boolean }
export interface Mapa { w: number; h: number; r: Zona[]; rot?: boolean }

/** La World Series va por países, no por ciudades, y no todas las ligas tienen mapa. */
export const tieneSedes = (clave: string): boolean => !isWS(clave) && !!venueMap(clave)

/** Sedes de una liga tal como se enseñan en la caja, la lista y el mapa. */
export function sedesDe(clave: string) {
  const s = temporada()
  const L = s.leagues[clave]!
  const puestas = L.venues ?? {}
  const total: number = nJ(clave)
  const jornada: number = venueSel(clave)
  const jugadas = s.phase === 'pre' ? 0 : L.played
  const ciudad = (j: number): string | null => venueZone(clave, puestas[j])?.c ?? null
  const usadaEn = new Map(Object.entries(puestas).filter(([j]) => +j < total).map(([j, id]) => [id, +j]))
  return {
    mapa: venueMap(clave) as Mapa,
    total, jornada, usadaEn,
    elegidas: Object.keys(puestas).filter((j) => +j < total).length,
    ciudad: ciudad(jornada),
    zona: (venueZone(clave, puestas[jornada]) ?? null) as Zona | null,
    jornadas: Array.from({ length: total }, (_, j) => ({ j, ciudad: ciudad(j) ?? '—', jugada: j < jugadas })),
  }
}

/** «Sevilla (Andalucía) · J3» */
export const nombreZona = (z: Zona, jornada?: number): string =>
  `${z.c}${z.c === z.n ? '' : ` (${z.n})`}${jornada == null ? '' : ` · J${jornada + 1}`}`
