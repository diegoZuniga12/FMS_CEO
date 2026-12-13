import { isRB, rbEvent } from '../../juego/competiciones/red-bull.js'
import { natKeys } from '../../juego/datos/constantes.js'
import { lgSize } from '../../juego/simulacion/ligas.js'
import { toast } from '../../pantallas/nucleo/interfaz.js'
import type { TorneoRedBull } from '../../tipos'
import { estado, temporada } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import CrearDuelo from './CrearDuelo.vue'
import PuntosAscenso from './PuntosAscenso.vue'
import RankingAscenso from './RankingAscenso.vue'
import ResultadoFmsUnder from './ResultadoFmsUnder.vue'
import ResultadoUnder from './ResultadoUnder.vue'

const torneoUnder = (clave: string, dia?: number) => temporada().under?.find((e) => e.key === clave && (dia == null || e.day === dia))

/** Puntos de ascenso que ha dado una competición under o de Red Bull. */
export function showAscGain(clave: string, dia?: number): void {
  const ev = isRB(clave) ? (rbEvent(temporada(), clave) as TorneoRedBull | undefined) : torneoUnder(clave, dia)
  if (ev?.played) abrirVentana(PuntosAscenso, { clave, ev }, { tema: clave, clase: 'agm', sinScroll: true })
}

/** Ranking de ascenso de una liga; si no está activa, de la primera. */
export function showAscRanking(clave?: string): void {
  const ligas = natKeys(temporada()) as string[]
  const elegida = clave && ligas.includes(clave) ? clave : ligas[0]
  if (elegida) abrirVentana(RankingAscenso, { clave: elegida })
}

export function poOpenManual(clave: string): void {
  const s = temporada()
  if (s.phase !== 'pre') return
  const plazas = lgSize(clave) as number
  if (s.leagues[clave]!.competitors.length < plazas) {
    toast(`Completa antes el line up (${plazas} competidores).`)
    return
  }
  estado().ui.poM = { k: clave, a: null, b: null, q: '' }
  abrirVentana(CrearDuelo, { clave }, { clase: 'uqwide' })
}

/** FMS Under de una liga, desde el calendario. */
export function fuShowModal(clave: string): void {
  const { fu } = temporada().leagues[clave]!
  if (fu?.played) abrirVentana(ResultadoFmsUnder, { clave, fu }, { tema: `fu_${clave}`, clase: 'wide' })
}

/** Competición under externa, desde el calendario. */
export function showUnder(clave: string, dia: number): void {
  const ev = torneoUnder(clave, dia)
  if (ev) abrirVentana(ResultadoUnder, { ev }, { clase: 'wide' })
}
