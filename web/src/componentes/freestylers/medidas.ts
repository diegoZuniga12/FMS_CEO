import { pcFit } from '../../pantallas/pc.js'

// Las mismas medidas que en estilos/plantilla.css. Con poca altura la foto va al lado, no encima.
const ALTO_BAJO = 700
const DE_PIE = { ancho: 138, alto: 148 } as const
const TUMBADA = { ancho: 196, alto: 122 } as const
const HUECO = 8

/** Tarjetas de freestyler que caben en la página, según lo que ya ocupa el resto. */
export function tarjetasPorPagina(altoOcupado: number, margenes = 0): number {
  const { ancho, alto } = window.innerHeight < ALTO_BAJO ? TUMBADA : DE_PIE
  return pcFit(ancho, alto, altoOcupado, margenes, HUECO)
}
