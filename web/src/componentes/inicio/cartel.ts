import { INTL, isWS } from '../../juego/datos/constantes.js'
import { RB_INT } from '../../juego/competiciones/red-bull.js'
import { computeStandings, nJ } from '../../juego/simulacion/ligas.js'
import { venueName } from '../../juego/simulacion/sedes.js'
import { compChampions } from '../../juego/simulacion/titulos.js'
import type { Batalla, Liga, Puesto, Temporada } from '../../tipos'
import { freestyler } from '../../vue/juego'
import type { Protagonista } from '../comunes/CaraACara.vue'
import { dentroDe, escribirFecha, proximasFechas, VOTACION, type Fecha, type FechaEscrita } from '../navegacion/proxima-fecha'

/** Lo siguiente que pasa, con el enfrentamiento que lo vende. */
export interface CartelFecha extends FechaEscrita {
  cuando: string
  /** De qué va el cara a cara. */
  asunto: string
  lados: Protagonista[]
  jornadas: { hechas: number; total: number } | null
  vista: { nombre: string; key?: string }
}
type Duelo = Pick<CartelFecha, 'asunto' | 'lados'>

const NADA: Duelo = { asunto: '', lados: [] }

/** Los cruces solo se enseñan si ya se han decidido o revelado: igual que en la pantalla de la liga. */
function batallaEstrella(L: Liga): Duelo | null {
  const j = L.played
  if (!L.confirmed?.[j] && !L.pv?.[j]) return null
  const tiron = (m: Batalla): number => freestyler(m.a).fama + freestyler(m.b!).fama
  const [mejor] = (L.rounds[j] ?? []).filter((m) => m.b && !m.ep).sort((a, b) => tiron(b) - tiron(a))
  if (!mejor) return null
  return { asunto: 'La batalla de la jornada', lados: [mejor.a, mejor.b!].map((id) => ({ id, dato: `Nivel ${freestyler(id).nivel}` })) }
}

function peleaPorElLiderato(L: Liga): Duelo | null {
  const [a, b] = computeStandings(L) as Puesto[]
  if (!L.played || !a || !b) return null
  const asunto = a.pts === b.pts ? 'Empatados arriba' : `Liderato a ${a.pts - b.pts} ${a.pts - b.pts === 1 ? 'punto' : 'puntos'}`
  return { asunto, lados: [a, b].map((p) => ({ id: p.id, dato: `${p.pts} puntos` })) }
}

function coronaVigente(key: string): Duelo {
  const kind = key === INTL.key ? 'intl' : key === RB_INT.key || key === VOTACION ? 'rbi' : key.startsWith('rb_') ? 'rb' : 'fms'
  const ultimo = (compChampions({ kind, key }) as { id: string; year: number }[]).at(-1)
  return ultimo ? { asunto: 'Corona vigente', lados: [{ id: ultimo.id, dato: `Ganó en ${ultimo.year}` }] } : NADA
}

function dueloDe(L: Liga | undefined, key: string): Duelo {
  return (L && (batallaEstrella(L) ?? peleaPorElLiderato(L))) ?? coronaVigente(key)
}

function dondeVa(f: FechaEscrita): CartelFecha['vista'] {
  if (f.redBull) return { nombre: 'redbull' }
  return f.clave === INTL.key ? { nombre: 'intl' } : { nombre: 'league', key: f.clave }
}

function lugar(f: Fecha, L: Liga | undefined): string {
  if (!L || !f.j) return ''
  const pais = isWS(f.key) ? L.wsSede?.[f.j - 1] : undefined
  return [venueName(L, f.j - 1) as string, pais].filter(Boolean).join(', ')
}

export function cartelDe(s: Temporada): CartelFecha | null {
  const [f] = proximasFechas(s, 1)
  if (!f) return null
  const escrita = escribirFecha(f, s)
  const L = f.fu ? undefined : s.leagues[f.key]
  return {
    ...escrita,
    detalle: [escrita.detalle, lugar(f, L)].filter(Boolean).join(' · '),
    cuando: dentroDe(escrita.faltan),
    ...dueloDe(L, f.key),
    jornadas: L ? { hechas: L.played, total: nJ(f.key) } : null,
    vista: dondeVa(escrita),
  }
}

/** Con el año terminado, en el cartel sale quien ganó el Internacional, si se jugó. */
export function cartelFinal(s: Temporada): { titulo: string; lados: Protagonista[] } {
  const { champion, runnerUp, played } = s.intl
  if (!played || !champion) return { titulo: `Temporada ${s.year} terminada`, lados: [] }
  return { titulo: `Campeón del ${INTL.name} ${s.year}`, lados: [{ id: champion, dato: runnerUp ? `Ganó la final a ${freestyler(runnerUp).name}` : 'Campeón' }] }
}
