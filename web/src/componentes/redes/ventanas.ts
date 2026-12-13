import { INTL } from '../../juego/datos/constantes.js'
import { save } from '../../juego/nucleo/guardado.js'
import { temporada } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import VentanaCampeon from './VentanaCampeon.vue'
import VentanaCruces from './VentanaCruces.vue'
import VentanaLineUp from './VentanaLineUp.vue'

const opciones = (clave: string) => ({ tema: clave, clase: 'lineup', sinScroll: true })

/** Apunta que ya se ha visto y dice si lo estaba antes. */
function marcarVisto(de: { shown?: boolean }): boolean {
  const yaVisto = !!de.shown
  de.shown = true
  save()
  return yaVisto
}

/** Lo que se publicó de una liga, o del Internacional. */
const competicion = (clave: string) => (clave === INTL.key ? temporada().intl : temporada().leagues[clave])

export function openLineup(clave: string): void {
  const lu = competicion(clave)?.lu
  if (lu) abrirVentana(VentanaLineUp, { clave, lu, yaVisto: marcarVisto(lu) }, opciones(clave))
}

export function openPairs(clave: string, jornada?: number): void {
  const L = temporada().leagues[clave]!
  const j = jornada ?? L.played
  const pv = L.pv?.[j]
  if (pv) abrirVentana(VentanaCruces, { clave, j, pv, yaVisto: marcarVisto(pv) }, opciones(clave))
}

export function openChamp(clave: string): void {
  const de = competicion(clave)?.champTw
  if (!de) return
  marcarVisto(de)
  abrirVentana(VentanaCampeon, { clave, de }, opciones(clave))
}
