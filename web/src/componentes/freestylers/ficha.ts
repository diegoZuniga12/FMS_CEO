import { fby } from '../../juego/nucleo/estado.js'
import { abrirVentana } from '../../vue/ventanas'
import FichaFreestyler from './FichaFreestyler.vue'

/** Abre la ficha de un freestyler. */
export function showFreestyler(id: string): void {
  if (fby(id)) abrirVentana(FichaFreestyler, { id }, { clase: 'mu ficha' })
}
