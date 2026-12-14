import { valorarCruce, type ValorCruce } from '../../mundo/cruces'
import { tablaDe } from '../../mundo/puente'
import type { Ctx } from '../../mundo/tipos'
import { temporada } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import VentanaInteres from './VentanaInteres.vue'

/** Interés de un cruce de la próxima jornada de una liga: cuenta también lo que se juegan en su tabla. */
export function interesEn(c: Ctx, clave: string, a: string, b: string): ValorCruce {
  return valorarCruce(c, a, b, tablaDe(temporada().leagues[clave]!))
}
/** Enseña de dónde sale el interés de un cruce. */
export const explicarInteres = (clave: string, a: string, b: string): void => abrirVentana(VentanaInteres, { clave, a, b }, { clase: 'mu interes' })
