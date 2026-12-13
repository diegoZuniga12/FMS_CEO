import { rbNeedsVote } from '../../juego/competiciones/red-bull.js'
import { temporada } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import ResultadoVotacion from './ResultadoVotacion.vue'
import VotarComodines from './VotarComodines.vue'

/** Votación de los tres comodines del Internacional de Red Bull. */
export function abrirVotacion(): void {
  const s = temporada()
  if (rbNeedsVote(s, s.day)) abrirVentana(VotarComodines, {}, { clase: 'vote' })
}

export function abrirResultado(): void {
  abrirVentana(ResultadoVotacion, {}, { clase: 'vote' })
}
