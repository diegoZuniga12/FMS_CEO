import type { EventoUnico } from '../../../tipos'
import type { Noticia, Redactor } from '../noticia'
import { POLEMICAS } from './polemicas'
import { TEMPORADA } from './temporada'
import { VISITAS } from './visitas'

/** Una noticia por tipo de evento. Para añadir un evento nuevo, se añade aquí su texto. */
export const REDACTORES: Record<string, Redactor> = { ...POLEMICAS, ...VISITAS, ...TEMPORADA }

export function redactar(ev: EventoUnico): Noticia {
  const redactor = REDACTORES[ev.type]
  if (!redactor) console.error('Evento sin noticia:', ev.type)
  return redactor?.(ev) ?? { seccion: '⚡ Última hora', titulo: '', bloques: [] }
}
