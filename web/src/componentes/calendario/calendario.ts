import { fuByDay, fuDef } from '../../juego/competiciones/ascenso.js'
import { RB_INT, rbByDay, rbdef, rbEvent, rbOn } from '../../juego/competiciones/red-bull.js'
import { udef, underByDay } from '../../juego/competiciones/under.js'
import { INTL, ldef, LOGOS, MESES, natKeys } from '../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { LU_RESERVED } from '../../juego/datos/textos/twiteros.js'
import { fname } from '../../juego/nucleo/estado.js'
import { dateToDay, dayToDate } from '../../juego/nucleo/fechas.js'
import { eventsByDay, lastNationalDay } from '../../juego/simulacion/calendario.js'
import { ligaElegida } from '../../juego/simulacion/fechas-a-mano.js'
import { nJ } from '../../juego/simulacion/ligas.js'
import { logoUnder } from '../comunes/logo-under'
import type { Temporada } from '../../tipos'

export type PorDia<T> = Partial<Record<number, T>>
export interface EventoFms { day: number; key: string; j: number | null }
interface EventoUnder { key: string; played?: boolean; n?: number; champion?: string | null }

/** Etiqueta de color dentro de un día. */
export interface Pastilla { clase: string; estilo?: string; logo?: string; titulo: string; detalle: string }
export interface Dia { dia: number; numero: number; clases: string[]; reservado: boolean; pastillas: Pastilla[]; votacion: boolean; leer: string }

const VIERNES = 4
const SABADO = 5
const logoDe = (key: string): string | undefined => (LOGOS as Record<string, string>)[key]
const campeon = (id: string): string => `🏆 ${fname(id)}`

function pastillaFms(s: Temporada, { key, j }: EventoFms, jugado: boolean): Pastilla {
  const def = ldef(key)!
  const esIntl = key === INTL.key
  return {
    clase: jugado ? 'played' : '',
    estilo: `background:${def.badge}; color:${def.fg}`,
    logo: logoDe(key),
    titulo: esIntl ? 'INTL' : `${def.short} · J${j}`,
    detalle: !esIntl ? def.name : s.intl.champion ? campeon(s.intl.champion) : 'Eliminatoria',
  }
}

function pastillaRedBull(s: Temporada, key: string, jugado: boolean): Pastilla {
  const def = rbdef(key)!
  const esIntl = key === RB_INT.key
  const ganador = rbEvent(s, key).champion as string | null
  return {
    clase: ['rb', esIntl ? 'int' : '', jugado ? 'played' : ''].join(' '),
    titulo: `RB ${def.short}`,
    detalle: ganador ? campeon(ganador) : esIntl ? `📍 ${s.rb.inter.sede}` : def.name,
  }
}

function pastillaUnderDeLiga(s: Temporada, liga: string): Pastilla {
  const def = fuDef(liga)
  const { fu } = s.leagues[liga]!
  return {
    clase: fu?.played ? 'fu played' : 'fu',
    estilo: `background:${def.color}; color:${def.fg}`,
    logo: (EXTRA_IMG as Record<string, string>).fms_under,
    titulo: `${ldef(liga)!.short} · J${nJ(liga) + 1}`,
    detalle: fu?.played ? `⬆️ ${fname(fu.champion)}` : 'FMS Under',
  }
}

function pastillaUnder({ key, played, n, champion }: EventoUnder): Pastilla {
  const def = udef(key)!
  return {
    clase: played ? 'under played' : 'under',
    estilo: `background:${def.color}`,
    logo: logoUnder(key) ?? undefined,
    titulo: def.short + (n ? ` ${n}` : ''),
    detalle: champion ? campeon(champion) : def.name,
  }
}

/** Días en los que, en pretemporada, la liga elegida no puede poner fecha. */
function bloqueosDe(s: Temporada): (dia: number) => string[] {
  const liga = ligaElegida(s) as string
  const { date: diaIntl } = s.intl
  if (liga === INTL.key) {
    const faltan = natKeys(s).some((k: string) => s.leagues[k]!.dates.length < nJ(k))
    const ultimo = lastNationalDay(s)
    return (d) => (faltan || d <= ultimo ? ['blocked'] : [])
  }
  const fechas = s.leagues[liga]?.dates ?? []
  return (d) => {
    const despues = s.intlEnabled && diaIntl != null && d >= diaIntl ? ['blocked'] : []
    if (d < LU_RESERVED) return [...despues, 'reserved']
    return fechas.some((x) => Math.abs(x - d) === 1) ? [...despues, 'blocked', 'adj'] : despues
  }
}

/** Los días de un mes y cuántos huecos hay antes del 1 (la semana empieza en lunes). */
export function mesDe(s: Temporada, mes: number): { huecos: number; dias: Dia[] } {
  const primero = dateToDay(s.year, mes, 1) as number
  const cuantos = new Date(Date.UTC(s.year, mes + 1, 0)).getUTCDate()
  const huecos = (dayToDate(s.year, primero).getUTCDay() + 6) % 7
  const fms = eventsByDay(s) as PorDia<EventoFms>
  const redBull = rbByDay(s) as PorDia<{ key: string }>
  const under = underByDay(s) as PorDia<EventoUnder>
  const underDeLiga = fuByDay(s) as PorDia<string>
  const pre = s.phase === 'pre'
  const enMarcha = s.phase === 'live'
  const bloqueos = pre ? bloqueosDe(s) : () => []

  const dias = Array.from({ length: cuantos }, (_, i): Dia => {
    const dia = primero + i
    const semana = (huecos + i) % 7
    const jugado = s.phase === 'done' || (enMarcha && dia < s.day)
    const ev = fms[dia]
    const rb = redBull[dia]
    const un = under[dia]
    const deLiga = underDeLiga[dia]
    const bloqueado: string[] = ev ? [] : bloqueos(dia)
    return {
      dia,
      numero: i + 1,
      clases: [
        ...(semana >= SABADO ? ['weekend'] : []),
        ...(pre && semana >= VIERNES ? ['prime'] : []),
        ...(enMarcha && dia < s.day ? ['past'] : []),
        ...(enMarcha && dia === s.day ? ['today'] : []),
        ...bloqueado,
      ],
      reservado: bloqueado.includes('reserved'),
      pastillas: [
        ...(ev ? [pastillaFms(s, ev, jugado)] : []),
        ...(rb ? [pastillaRedBull(s, rb.key, jugado)] : []),
        ...(deLiga ? [pastillaUnderDeLiga(s, deLiga)] : []),
        ...(un ? [pastillaUnder(un)] : []),
      ],
      votacion: !!rbOn(s) && dia === s.rb.inter.voteDay,
      leer: `${i + 1} de ${MESES[mes]}${ev ? `, ${ldef(ev.key)!.name}${ev.j ? ` jornada ${ev.j}` : ''}` : ''}${rb ? `, ${rbdef(rb.key)!.name}` : ''}`,
    }
  })
  return { huecos, dias }
}
