import { palmaresComps } from '../../juego/simulacion/titulos.js'
import type { Competicion } from '../../tipos'
import { abrirVentana } from '../../vue/ventanas'
import RankingTitulos from './RankingTitulos.vue'

/** Abre el ranking de títulos de una competición. */
export function showPalmares(clave: string): void {
  const de = (palmaresComps() as Competicion[]).find((c) => c.key === clave)
  if (de) abrirVentana(RankingTitulos, { de })
}
