import { save } from '../../juego/nucleo/guardado.js'
import { estado, temporada } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import Bancarrota from './Bancarrota.vue'
import FinTemporada from './FinTemporada.vue'
import ResumenHistorial from './ResumenHistorial.vue'

/** Final de la partida: cerraste una temporada con la caja en negativo (Empresario y Pandemia). */
export function showBankrupt(): void {
  const { company } = estado()
  if (!company?.lost) return
  company.lostSeen = true
  save()
  abrirVentana(Bancarrota, {}, { clase: 'wide', bloqueada: true })
}

/** Resumen al terminar la temporada. Si hubo bancarrota, la primera vez se enseña antes ese final. */
export function showSummary(sinFinal = false): void {
  const { company } = estado()
  const s = temporada()
  if (!sinFinal && company?.lost && !company.lostSeen && s.phase === 'done') showBankrupt()
  else if (s.summary) abrirVentana(FinTemporada, { num: s.number }, { clase: 'summary' })
}

/** Resumen de una temporada del historial. */
export function showSeasonSummary(num: number): void {
  const s = estado().seasons.find((x) => x.number === num)
  if (s?.summary) abrirVentana(ResumenHistorial, { num }, { clase: 'summary' })
}
