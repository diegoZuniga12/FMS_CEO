import { fuOn } from '../../juego/competiciones/ascenso.js'
import { isWS } from '../../juego/datos/constantes.js'
import { lgSize, nJ } from '../../juego/simulacion/ligas.js'
import { preseasonIssues } from '../../juego/simulacion/pretemporada.js'
import { isPC } from '../../pantallas/pc.js'
import type { Liga, Temporada } from '../../tipos'
import { useJuego } from '../../vue/juego'

/* Lo que comparten los pasos de la pretemporada. */

const ALTO_HOLGADO = 860

/** PC con la ventana baja: hay que ahorrar textos para que no salga scroll. */
export const usePocoAlto = () => useJuego(() => isPC() && window.innerHeight < ALTO_HOLGADO)

export const nominaDe = (L: Liga): number => L.competitors.reduce((suma, id) => suma + (L.contracts[id] || 0), 0)

export function plantillasCompletas(s: Temporada): boolean {
  return s.activeKeys.length > 0 && s.activeKeys.every((k) => s.leagues[k]!.competitors.length === lgSize(k, s))
}

/** Fechas que hay que poner en el calendario y cuántas están puestas. */
export function fechasDe(s: Temporada): { puestas: number; total: number } {
  const internacional = { puestas: s.intlEnabled && s.intl.date != null ? 1 : 0, total: s.intlEnabled ? 1 : 0 }
  return s.activeKeys.reduce((suma, k) => {
    const L = s.leagues[k]!
    const conUnder = fuOn(s) && !isWS(k)
    return {
      puestas: suma.puestas + L.dates.length + (conUnder && L.fuDate != null ? 1 : 0),
      total: suma.total + nJ(k) + (conUnder ? 1 : 0),
    }
  }, internacional)
}

/** Lo que falta para poder empezar, ya redactado. */
export const pendientesDe = (s: Temporada): string[] => preseasonIssues(s) as string[]
