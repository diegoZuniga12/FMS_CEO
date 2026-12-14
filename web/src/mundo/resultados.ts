import { campana, r1 } from './azar'
import { esHistorica, notaDe } from './batalla'
import type { Combate, Ctx } from './tipos'

/** Formas de los datos del motor de siempre que lee el puente, y cómo se pasan a combates del mundo. */
export interface Partido { a: string; b: string; ep?: boolean; postponed?: boolean; result: { winner: string; loser: string } | null }
export interface Cuadro { rounds: Partido[][]; third?: Partido }
export interface EventoMotor { key?: string; n?: number; day: number; played?: boolean; champion?: string; runnerUp?: string; bracket?: Cuadro | null; battles?: Partido[]; sede?: string }
export interface LigaMotor { key: string; competitors: string[]; dates: number[]; rounds: Partido[][]; finished: boolean; finalStandings: string[]; hype?: number; interes?: number[]; venues?: Record<number, string>; income?: number; played?: number; wsSede?: Record<number, string>; contracts?: Record<string, number>; spkCosts?: Record<string, number>; jdCosts?: Record<string, number>; djCost?: number; epFees?: Record<number, number> }
export interface TemporadaMotor {
  year: number
  day: number
  phase: 'pre' | 'live' | 'done'
  activeKeys: string[]
  leagues: Record<string, LigaMotor>
  fin: { income: number; views?: number; sponsors?: number; salaries: number; production: number }
  streams?: { key: string; j: number; who: string; good: boolean; done: boolean }[]
  intlEnabled: boolean
  intl: { played: boolean; bracket: Cuadro | null; qualifiers: string[]; champion: string | null; runnerUp: string | null; sede: string | null; date?: number | null; income?: number }
  rb: { events: EventoMotor[]; inter: EventoMotor }
  under?: EventoMotor[]
}

/** El motor dice quién gana; las notas se reconstruyen con el nivel de los dos, respetando siempre ese resultado. */
export function contar(c: Ctx, x: Partido, ronda: string): Combate[] {
  if (!x.result) return []
  const { winner, loser } = x.result
  const fw = c.persona(winner), fl = c.persona(loser)
  if (!fw || !fl || winner === loser) return []
  // sale en el historial del juego: aunque se retire, no se puede olvidar
  for (const id of [winner, loser]) { const k = c.m.carreras[id]; if (k) k.fijo = true }
  const base = (fw.nivel + fl.nivel) / 2
  const dif = Math.abs(campana(c.m)) * 5 + Math.max(0, fw.nivel - fl.nivel) * 0.5
  const dia = campana(c.m) * 4
  const nw = notaDe(base + dia + dif / 2), nl = Math.min(nw, notaDe(base + dia - dif / 2))
  const b: Combate = { a: x.a, b: x.b, w: winner, pa: r1(x.a === winner ? nw : nl), pb: r1(x.b === winner ? nw : nl), r: ronda }
  if (fl.nivel - fw.nivel >= 9) b.sorpresa = true
  if (dif < 1.2) b.replica = true
  if (esHistorica(nw, nl)) b.historica = true
  return [b]
}
const NOMBRES = ['Final', 'Semifinal', 'Cuartos', 'Octavos', 'Dieciseisavos']
export function deCuadro(c: Ctx, B?: Cuadro | null): Combate[] {
  if (!B) return []
  return [...B.rounds.flatMap((r, i) => r.flatMap((x) => contar(c, x, NOMBRES[B.rounds.length - 1 - i] ?? 'Primera ronda'))), ...(B.third ? contar(c, B.third, 'Tercer puesto') : [])]
}
