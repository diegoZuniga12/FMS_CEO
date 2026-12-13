import { daysInYear } from '../../../juego/nucleo/fechas.js'
import { nextStopDay } from '../../../juego/simulacion/calendario.js'
import { advance } from '../../../pantallas/nucleo/avanzar.js'
import { temporada } from '../../../vue/juego'
import { capa, montarCapa, vaciarCapa } from '../espectaculo'
import AvanceCalendario from './AvanceCalendario.vue'

/** Pasa los días en el calendario hasta la próxima fecha («event») o hasta fin de año («year») y luego los juega. */
export function animatedAdvance(modo: 'event' | 'year'): void {
  const s = temporada()
  if (s.phase !== 'live' || capa('calAnim').innerHTML) return
  const destino: number = nextStopDay(s, modo)
  if (destino <= s.day) {
    advance(modo)
    return
  }
  const alLlegar = (): void => {
    vaciarCapa('calAnim')
    advance(modo)
  }
  montarCapa('calAnim', AvanceCalendario, { modo, destino, finDeAno: destino === daysInYear(s.year) - 1, alLlegar })
}
