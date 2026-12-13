import type { IconDefinition } from '@fortawesome/fontawesome-common-types'
import {
  faBookOpen, faBriefcase, faBullseye, faCalendarDays, faEarthAmericas, faHouse, faMicrophoneLines, faNewspaper, faRankingStar, faStar, faTrophy,
} from '@fortawesome/free-solid-svg-icons'
import type { Temporada } from '../../tipos'

export interface Seccion { clave: string; nombre: string; icono: IconDefinition }
export interface Grupo { titulo: string; secciones: Seccion[] }

/** Todas las pantallas, agrupadas por lo que se va a hacer en ellas. */
const GRUPOS: readonly Grupo[] = [
  { titulo: 'Tu FMS', secciones: [
    { clave: 'dashboard', nombre: 'Inicio', icono: faHouse },
    { clave: 'empresa', nombre: 'Empresa', icono: faBriefcase },
    { clave: 'calendar', nombre: 'Calendario', icono: faCalendarDays },
  ] },
  { titulo: 'Competición', secciones: [
    { clave: 'leagues', nombre: 'Ligas', icono: faRankingStar },
    { clave: 'intl', nombre: 'Internacional', icono: faEarthAmericas },
    { clave: 'redbull', nombre: 'Red Bull', icono: faBullseye },
  ] },
  { titulo: 'La escena', secciones: [
    { clave: 'freestylers', nombre: 'Freestylers', icono: faMicrophoneLines },
    { clave: 'mundo', nombre: 'Mundo', icono: faNewspaper },
  ] },
  { titulo: 'Archivo', secciones: [
    { clave: 'palmares', nombre: 'Palmarés', icono: faTrophy },
    { clave: 'mvps', nombre: 'MVPs', icono: faStar },
    { clave: 'history', nombre: 'Historial', icono: faBookOpen },
  ] },
]

/** La vista de dentro también marca la sección de fuera. */
const PERTENECE: Readonly<Record<string, string>> = { league: 'leagues', hseason: 'history' }

export const seccionDe = (vista: string): string => PERTENECE[vista] ?? vista

/** El Internacional solo aparece cuando está activo o ya se ha jugado. */
export function gruposDe(s: Temporada): Grupo[] {
  const conInternacional = s.intlEnabled || !!s.intl.played
  return GRUPOS.map((g) => ({ ...g, secciones: g.secciones.filter((x) => x.clave !== 'intl' || conInternacional) }))
}
