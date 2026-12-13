import { fuByDay, fuDef } from '../../juego/competiciones/ascenso.js'
import { isRB, RB_INT, rbdef, rbEventsList, rbOn } from '../../juego/competiciones/red-bull.js'
import { INTL, ldef } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { seasonEvents } from '../../juego/simulacion/calendario.js'
import type { Temporada } from '../../tipos'

/** Una fecha que está por llegar, sea de tus ligas, de Red Bull o de ascenso. */
export interface Fecha { day: number; key: string; j?: number | null; fu?: boolean }
export interface FechaEscrita { clave: string; dia: string; faltan: number; nombre: string; detalle: string; redBull: boolean }

export const VOTACION = 'vote'

export function proximasFechas(s: Temporada, cuantas: number): Fecha[] {
  const under = Object.entries(fuByDay(s)).map(([dia, key]) => ({ day: Number(dia), key: key as string, fu: true }))
  const votacion = rbOn(s) && !s.rb.inter.voted ? [{ day: s.rb.inter.voteDay, key: VOTACION }] : []
  return [...(seasonEvents(s) as unknown as Fecha[]), ...under, ...(rbEventsList(s) as Fecha[]), ...votacion]
    .filter((f) => f.day >= s.day)
    .sort((a, b) => a.day - b.day)
    .slice(0, cuantas)
}

function nombrar({ key, j, fu }: Fecha, s: Temporada): [nombre: string, detalle: string] {
  if (key === VOTACION) return ['Red Bull Internacional', 'Votación de comodines']
  if (isRB(key)) return [rbdef(key)!.name, key === RB_INT.key ? `En ${s.rb.inter.sede}` : '']
  if (fu) return [fuDef(key).name, 'Ascenso']
  if (key === INTL.key) return [INTL.name, s.intl.sede ? `En ${s.intl.sede}` : '']
  return [ldef(key)!.name, j ? `Jornada\u00a0${j}` : '']
}

export function escribirFecha(f: Fecha, s: Temporada): FechaEscrita {
  const [nombre, detalle] = nombrar(f, s)
  return { clave: f.key, dia: fmtDay(s.year, f.day), faltan: f.day - s.day, nombre, detalle, redBull: isRB(f.key) || f.key === VOTACION }
}

export const dentroDe = (dias: number): string => (dias <= 0 ? 'Hoy' : dias === 1 ? 'Mañana' : `En ${dias} días`)
