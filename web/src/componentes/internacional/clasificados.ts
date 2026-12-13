import { ldef, natKeys } from '../../juego/datos/constantes.js'
import { computeStandings } from '../../juego/simulacion/ligas.js'
import { intlQualifiers } from '../../juego/simulacion/simulacion.js'
import type { Liga, Puesto, Temporada } from '../../tipos'

export interface Clasificado { id: string; liga: string; merito: string }
/** `firme`: la fase regular ha terminado en todas las ligas y ya no cambia nada. */
export interface Clasificacion { firme: boolean; quienes: Clasificado[] }

const ordenDe = (L: Liga): string[] => (L.finalStandings?.length ? L.finalStandings : (computeStandings(L) as Puesto[]).map((p) => p.id))

/**
 * Quién iría al Internacional si las ligas acabaran hoy. Usa la misma regla con la que se reparten las plazas
 * de verdad, sobre la clasificación de ahora. Sin ninguna liga empezada no dice nada.
 */
export function clasificadosHoy(s: Temporada): Clasificacion | null {
  const claves = natKeys(s) as string[]
  const ligas = claves.map((k) => s.leagues[k]!)
  if (!s.intlEnabled || claves.length < 4 || s.phase === 'pre' || !ligas.some((L) => L.played)) return null
  const orden = Object.fromEntries(claves.map((k, i) => [k, ordenDe(ligas[i]!)]))
  const leagues = { ...s.leagues, ...Object.fromEntries(claves.map((k, i) => [k, { ...ligas[i]!, finalStandings: orden[k]! }])) }
  const { ids, wildcards = [] } = intlQualifiers({ ...s, leagues }) as { ids: string[]; wildcards?: string[] }
  const quienes = ids.map((id) => {
    const liga = claves.find((k) => orden[k]!.includes(id)) ?? ''
    const pais = liga ? (ldef(liga)!.name as string).replace('FMS ', '') : ''
    const puesto = liga ? `${orden[liga]!.indexOf(id) + 1}.º en ${pais}` : 'Campeón vigente'
    return { id, liga, merito: wildcards.includes(id) ? `Comodín, ${pais}` : puesto }
  })
  return { firme: ligas.every((L) => L.finished), quienes }
}
