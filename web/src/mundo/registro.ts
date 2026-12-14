import { azar, lim } from './azar'
import { cobrar } from './finanzas'
import { dueloSeguro, hoy, pesoTier } from './nucleo'
import { P } from './parametros'
import { aprender } from './progreso'
import type { Combate, Ctx, Duelo, Persona, Tier } from './tipos'

/** Sube o baja la fama de uno en uno: los decimales se convierten en probabilidad. */
export function moverFama(c: Ctx, f: Persona, d: number): void {
  const entera = Math.trunc(d)
  f.fama = Math.round(lim(f.fama + entera + (azar(c.m) < Math.abs(d - entera) ? Math.sign(d) : 0), 3, 99))
}
export const moverHype = (f: Persona, d: number): void => { f.hype = Math.round(lim((f.hype ?? 40) + d, 1, 99) * 10) / 10 }

export interface Peso {
  tier: Tier
  /** 0 a 1: cuánta gente lo ha visto. */
  eco: number
  ronda?: 'final' | 'semi'
  /** Lo ha jugado el motor de siempre, que ya mueve la fama y el hype. */
  externo?: boolean
}

/** Lo que cambia en las dos carreras después de una batalla. */
export function registrar(c: Ctx, x: Combate, p: Peso): void {
  const { m } = c
  const l = x.w === x.a ? x.b : x.a
  const fw = c.persona(x.w), fl = c.persona(l), kw = m.carreras[x.w], kl = m.carreras[l]
  if (!fw || !fl || !kw || !kl) return
  const esperado = 1 / (1 + 10 ** ((kl.elo - kw.elo) / 400))
  const mueve = P.elo.k * P.elo.peso[p.tier] * (p.ronda === 'final' ? 1.25 : 1)
  kw.elo = Math.round(kw.elo + mueve * (1 - esperado))
  kl.elo = Math.round(kl.elo - mueve * (1 - esperado) * 0.92)
  kw.pts += Math.round(pesoTier(p.tier) * (3 + (1 - esperado) * 8))
  for (const k of [kw, kl]) { k.t.b++; k.exp = lim(k.exp + 0.5 + pesoTier(p.tier) * 0.22); k.fat = lim(k.fat + 4 + pesoTier(p.tier)); k.ult = hoy(c) }
  kw.t.v++
  kw.t.racha = Math.max(1, kw.t.racha + 1)
  kl.t.racha = Math.min(-1, kl.t.racha - 1)
  // una racha ayuda cada vez menos: nadie se vuelve invencible ni se hunde para siempre
  kw.conf = lim(kw.conf + 4 * (1 - kw.conf / 130)); kl.conf = lim(kl.conf - 3.4 * (kl.conf / 70))
  kw.forma = lim(kw.forma + 1.6); kl.forma = lim(kl.forma - 1)
  kw.mot = lim(kw.mot + 1.2); kl.mot = lim(kl.mot - (kl.t.racha < -3 ? 1.6 : 0.5))
  for (const [f, k] of [[fw, kw], [fl, kl]] as const) {
    const nota = f.id === x.a ? x.pa : x.pb
    if (nota >= 7.8) k.rep = lim(k.rep + 0.25)
  }
  if (!p.externo) {
    moverFama(c, fw, p.eco * (0.35 + (1 - esperado) * 0.9) * (1 - fw.fama / 125)); moverFama(c, fl, -p.eco * 0.12)
    moverHype(fw, p.eco * 3 + (x.sorpresa ? 2.5 : 0)); moverHype(fl, x.polemica ? 0.5 : -p.eco)
  }
  aprender(c, fw, fl, p.tier, 1 - esperado)
  moverRivalidad(c, x, p)
}

export function moverRivalidad(c: Ctx, x: Combate, p: Peso): void {
  const { m } = c
  const d = dueloSeguro(m, x.a, x.b)
  if (x.w === d.a) d.va++; else d.vb++
  d.ult = hoy(c)
  const igualada = 1 - Math.min(1, Math.abs(x.pa - x.pb) / 3)
  const genio = [x.a, x.b].filter((id) => ['rebelde', 'mediatico', 'ambicioso'].includes(m.carreras[id]?.per ?? '')).length
  d.riv = lim(d.riv + (2 + igualada * 6 + (x.polemica ? 10 : 0) + (x.replica ? 4 : 0) + (p.ronda === 'final' ? 7 : 0) + genio * 1.5) * (0.35 + p.eco * 0.65))
  if (x.polemica) d.pol = (d.pol ?? 0) + 1
  d.tipo = tipoDuelo(c, d)
}
export function tipoDuelo(c: Ctx, d: Duelo): Duelo['tipo'] {
  const n = d.va + d.vb
  const ka = c.m.carreras[d.a], kb = c.m.carreras[d.b]
  if (!ka || !kb) return d.tipo
  if (n >= 5 && d.riv >= 45 && Math.abs(d.va - d.vb) <= Math.max(2, n * 0.4)) return 'clasico'
  if ((d.pol ?? 0) >= 2 && d.riv >= 40 && (ka.per === 'rebelde' || kb.per === 'rebelde')) return 'conflicto'
  if (d.riv >= 38 && n >= 2) return 'rivales'
  if (d.tipo === 'amigos' || d.tipo === 'mentor') return d.tipo
  if (n >= 3 && d.riv >= 14) return 'respeto'
  return undefined
}
export const NOMBRE_RELACION = { amigos: 'Amistad', rivales: 'Rivalidad', mentor: 'Mentoría', respeto: 'Respeto mutuo', conflicto: 'Conflicto', clasico: 'Clásico' } as const

/** Cobra un premio. Si tiene contrato contigo, tu parte entra en caja. */
export function premiar(c: Ctx, id: string, monto: number): void {
  const k = c.m.carreras[id]
  if (!k || monto <= 0) return
  k.t.pr += Math.round(monto) / 1000
  k.mot = lim(k.mot + Math.min(4, monto / 4000) * (k.meta === 'dinero' ? 1.6 : 1))
  const trato = c.m.cia.contratos.find((x) => x.f === id)
  if (trato?.parte) { const mio = monto * trato.parte; trato.ganado += Math.round(mio); cobrar(c, 'comisiones', mio) }
}
