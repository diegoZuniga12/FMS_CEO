import { ldef, LOGOS } from '../../../juego/datos/constantes.js'
import { fmtDay } from '../../../juego/nucleo/fechas.js'
import { nJ } from '../../../juego/simulacion/ligas.js'
import { venueEnsure, venueName } from '../../../juego/simulacion/sedes.js'
import { advance } from '../../../pantallas/nucleo/avanzar.js'
import { temporada } from '../../../vue/juego'
import { celebrarLiga } from '../celebracion/celebraciones'
import { cerrarEspectaculo, empezarEspectaculo, montarCapa, type Espectaculo } from '../espectaculo'
import Jornada from './Jornada.vue'

export interface DatosJornada {
  clave: string
  j: number
  titulo: string
  fecha: string
  logo: string
  /** Se vuelve a ver una jornada antigua: ya no hay sorpresas que guardar. */
  repetida: boolean
  /** Por dónde iba antes de refrescar la página. */
  sesion?: Espectaculo
}

function describir(clave: string, j: number): Omit<DatosJornada, 'repetida'> {
  const { year, leagues } = temporada()
  const L = leagues[clave]!
  const sede: string = venueName(L, j)
  return {
    clave, j,
    titulo: `${ldef(clave)!.name} · Jornada ${j + 1}${sede ? ` · FMS ${sede}` : ''}`,
    fecha: `${fmtDay(year, L.dates[j])} ${year}`,
    logo: (LOGOS as Record<string, string>)[clave]!,
  }
}

function jugar(clave: string, j: number): boolean {
  const L = temporada().leagues[clave]!
  L.shown = { ...L.shown, [j]: true }
  advance('day')
  return !!L.rounds[j]?.some((m) => m?.result)
}

/** Enseña la jornada que toca jugar o, con `jVista`, una que ya se jugó. */
export function openFMSShow(clave: string, jVista?: number, sesion?: Espectaculo): void {
  const L = temporada().leagues[clave]!
  const repetida = jVista != null
  const j = jVista ?? L.played
  venueEnsure(L, j)
  empezarEspectaculo({ kind: 'fms', key: clave, j, phase: 'intro', replay: sesion ? sesion.replay : repetida })
  if (!repetida && !jugar(clave, j)) {
    cerrarEspectaculo()
    return
  }
  const datos: DatosJornada = { ...describir(clave, j), repetida: sesion ? !!sesion.replay : repetida, sesion }
  const alAcabar = (): void => {
    cerrarEspectaculo()
    const ultima = j === nJ(clave) - 1
    if (!datos.repetida && temporada().leagues[clave]?.finished && ultima) celebrarLiga(clave)
  }
  montarCapa('rbShow', Jornada, { datos, alAcabar }, clave)
}
