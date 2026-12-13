import { estado } from '../../vue/juego'

const VOLVER: Record<string, string> = { dashboard: 'Inicio', leagues: 'Ligas', calendar: 'Calendario', intl: 'Internacional', freestylers: 'Freestylers', history: 'Historial' }

/** A dónde lleva el «‹» de una liga: a la pantalla desde la que se abrió. */
export function volverA(): { vista: string; nombre: string } {
  const desde: string = estado().view.params.from
  const vista = VOLVER[desde] ? desde : 'leagues'
  return { vista, nombre: VOLVER[vista]! }
}
