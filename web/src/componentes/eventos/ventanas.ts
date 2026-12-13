import { WA_TYPES, waInit } from '../../juego/eventos/whatsapp.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { EventoUnico, OpinionComunidad, OpinionStreamer } from '../../tipos'
import { temporada } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import BuscarSustituto from './BuscarSustituto.vue'
import ChatWhatsapp from './ChatWhatsapp.vue'
import ElegirRecuperativa from './ElegirRecuperativa.vue'
import Gallinero from './Gallinero.vue'
import HablaStreamer from './HablaStreamer.vue'
import NoticiaEvento from './NoticiaEvento.vue'
import { redactar } from './noticias'
import OpinaComunidad from './OpinaComunidad.vue'
import TeamRq from './TeamRq.vue'
import Tutorial from './Tutorial.vue'
import { TUTORIALES } from './tutoriales'

/** Enseña un evento. Los que piden una decisión no se cierran pulsando fuera. */
export function showUQ(ev: EventoUnico): void {
  const opciones = { tema: ev.key, bloqueada: true }
  if ((WA_TYPES as string[]).includes(ev.type)) waShow(ev)
  else if (ev.type === 'gall') gallShow(ev)
  else if (ev.type === 'teamrq') abrirVentana(TeamRq, { ev }, opciones)
  else if (ev.type === 'unavail') abrirVentana(ElegirRecuperativa, { ev }, { ...opciones, clase: 'uqwide' })
  else abrirVentana(NoticiaEvento, { ev, noticia: redactar(ev) }, opciones)
}

export function gallShow(ev: EventoUnico): void {
  abrirVentana(Gallinero, { ev }, { tema: ev.key, bloqueada: true })
}

export function waShow(ev: EventoUnico): void {
  waInit(ev)
  abrirVentana(ChatWhatsapp, { ev }, { clase: 'wam', bloqueada: true, sinScroll: true })
}

export function showReplace(clave: string): void {
  const [baja] = temporada().leagues[clave]!.pendingRep ?? []
  if (baja) abrirVentana(BuscarSustituto, { clave, baja }, { clase: 'wide', bloqueada: true })
  else render()
}

export function showExhibEvent(de: OpinionComunidad): void {
  abrirVentana(OpinaComunidad, { de }, { tema: de.key })
}

export function showStream(de: OpinionStreamer): void {
  abrirVentana(HablaStreamer, { de }, { tema: de.key, clase: 'wide stream' })
}

export function showTutorial(cual: string): void {
  const tutorial = TUTORIALES[cual]
  if (!tutorial) return
  const de = tutorial()
  abrirVentana(Tutorial, { de }, { clase: de.ancho ? 'tutwide' : '' })
}
