import { RB_COMODINES, rbdef, rbFirstPodium, rbOn, rbPrevSeason } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import type { Temporada } from '../../tipos'

/** Plazas del Red Bull Internacional. */
export const PLAZAS = 16

export interface Ocupada { id: string; motivo: string }
export interface Libre { que: string; cuando: string }
export interface Plazas { ocupadas: Ocupada[]; libres: Libre[]; campeonesPorDecidir: number }

/** El mismo motivo en dos palabras, para que quepa bajo una foto pequeña: «Campeón Red Bull España» es «Ganó España». */
export const motivoCorto = (motivo: string): string => motivo
  .replace(/^Campeón (Red Bull |Torneo de )?/, 'Ganó ')
  .replace(/^Podio del Internacional anterior \((.+)\)$/, '$1 el año pasado')
  .replace(/^Votación \(comodín\)$/, 'Por votación')
  .replace(/^Plaza vacante \(fama\)$/, 'Por fama')

const temporadaAnterior = (s: Temporada): Temporada | null => {
  const antes = rbPrevSeason(s) as unknown as Temporada | null
  return antes && rbOn(antes) ? antes : null
}

/** Podio del último Internacional: no juega nacionales, entra directo. */
export function podioDirecto(s: Temporada): string[] {
  if (s.rb.drawn) return s.rb.interPodium
  const antes = temporadaAnterior(s)?.rb.inter
  if (!antes?.played) return rbFirstPodium() as string[]
  return [antes.champion, antes.runnerUp, antes.third].filter((id): id is string => !!id)
}

/** Quién ganó este torneo la temporada pasada. */
export const ultimoCampeon = (s: Temporada, clave: string): string | null =>
  temporadaAnterior(s)?.rb.events.find((e) => e.key === clave && e.played)?.champion ?? null

/** Antes de la votación: quién tiene ya plaza y de qué torneo saldrá cada una de las que faltan. */
export function plazasDe(s: Temporada): Plazas {
  const torneos = [...s.rb.events].sort((a, b) => a.day - b.day)
  const pendientes = torneos.filter((e) => !e.played)
  const ocupadas = [
    ...podioDirecto(s).map((id, i) => ({ id, motivo: `Podio del Internacional anterior (${i + 1}º)` })),
    ...torneos.filter((e) => e.played).map((e) => ({ id: e.champion!, motivo: `Campeón ${rbdef(e.key)!.name}` })),
  ]
  const votacion = fmtDay(s.year, s.rb.inter.voteDay)
  const previstas = [
    ...pendientes.map((e) => ({ que: rbdef(e.key)!.name, cuando: fmtDay(s.year, e.day) })),
    ...Array.from({ length: RB_COMODINES }, () => ({ que: 'Votación', cuando: votacion })),
  ]
  const faltan = Math.max(0, PLAZAS - ocupadas.length)
  const libres = Array.from({ length: faltan }, (_, i) => previstas[i] ?? { que: 'Por decidir', cuando: '' })
  return { ocupadas, libres, campeonesPorDecidir: pendientes.length }
}
