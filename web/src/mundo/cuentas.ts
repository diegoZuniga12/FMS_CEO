import { lim } from './azar'
import { ciudad, mercadoDe } from './datos/ciudades'
import { P } from './parametros'
import { demanda, entradaJusta, mercado } from './publico'
import type { Categoria, Competencia, Ctx, PlanEdicion, Tier } from './tipos'

/** Lo que cuesta y lo que deja un evento. La usan igual las organizaciones rivales y tú. */
export interface Cuentas { in: Partial<Record<Categoria, number>>; out: Partial<Record<Categoria, number>>; entra: number; sale: number }

const CACHE_TIER: Record<Tier, number> = { GOD: 2.1, S: 1.5, A: 1, B: 0.6, C: 0.3 }
/** Lo que pide alguien por ir a un evento. */
export function cache(c: Ctx, id: string, tier: Tier): number {
  const f = c.persona(id)
  return f ? Math.round((50 + (f.fama / 100) ** 4.4 * 3600) * CACHE_TIER[tier]) : 0
}
export function costoViaje(c: Ctx, id: string, pais: string): number {
  const suyo = mercadoDe(c.persona(id)?.country ?? pais)
  if (suyo === pais) return 60
  return suyo === 'España' || pais === 'España' ? 950 : 480
}
export const costoSede = (nombre: string, aforo: number): number => Math.round((260 + aforo * 2.3) * ciudad(nombre).costo)
export const costoProduccion = (nivel: number, aforo: number): number => Math.round(22 * nivel ** 1.5 * (0.32 + aforo / 6500))
export const ingresoDigital = (pop: number, prod: number): number => Math.round(250 * Math.exp(pop / 23) * (0.6 + prod / 160))

/** Lonas, presentadores y regalos: lo que ponen las marcas en un evento según a cuánta gente llega y lo serio que parece. */
export const marcasEvento = (pop: number, prest: number, cred: number): number => Math.round(650 * Math.exp((pop * 0.6 + prest * 0.4) / 19) * (0.5 + cred / 130))

type PlanDinero = Pick<PlanEdicion, 'ciudad' | 'aforo' | 'entrada' | 'bolsa' | 'produccion' | 'marketing' | 'jueces'>
export function cuentas(c: Ctx, k: Competencia, plan: PlanDinero, asist: number, parts: readonly string[], noches = 1): Cuentas {
  const { pais } = ciudad(plan.ciudad)
  const jueces = plan.jueces.reduce((a, id) => a + (c.m.jueces.find((j) => j.id === id)?.costo ?? 300), 0)
  const entra = {
    taquilla: Math.round(asist * plan.entrada * 0.88),
    medios: ingresoDigital(k.pop, plan.produccion) * Math.min(3, noches),
    patrocinios: Math.round(marcasEvento(k.pop, k.prest, k.cred) * Math.min(2.5, 1 + (noches - 1) * 0.2)),
    merchandising: Math.round(asist * 1.3 * (k.prest / 100) * (mercado(c, pais).compra / 60)),
  }
  const sale = {
    eventos: (costoSede(plan.ciudad, plan.aforo) + jueces) * noches,
    produccion: costoProduccion(plan.produccion, plan.aforo) * noches,
    premios: plan.bolsa,
    contratos: parts.reduce((a, id) => a + cache(c, id, k.tier), 0),
    viajes: Math.round(parts.reduce((a, id) => a + costoViaje(c, id, pais), 0) * (1 + (noches - 1) * 0.5)),
    marketing: plan.marketing,
  }
  const suma = (x: Record<string, number>): number => Object.values(x).reduce((a, v) => a + v, 0)
  return { in: entra, out: sale, entra: suma(entra), sale: suma(sale) }
}

/** Un plan razonable: la sede que mejor encaja con la gente que se espera. */
export function planAutomatico(c: Ctx, k: Competencia, parts: readonly string[], lugar: string, mes: number, tope = Infinity): PlanEdicion {
  const L = ciudad(lugar)
  const entrada = entradaJusta(c, k.tier, L.pais)
  const marketing = Math.round(lim(400 + Math.exp(k.pop / 20) * 190, 300, 60000) / 100) * 100
  const gente = demanda(c, { comp: k, ciudad: lugar, mes, parts, entrada, marketing, produccion: k.prod }).personas
  const valor = (aforo: number): number => Math.min(gente, aforo) * entrada * 0.9 - costoSede(lugar, aforo) - costoProduccion(k.prod, aforo)
  const caben = L.sedes.filter((s) => costoSede(lugar, s[1]) < tope * 0.5).sort((a, b) => valor(b[1]) - valor(a[1]))
  const sede = caben[0] ?? [...L.sedes].sort((a, b) => a[1] - b[1])[0]!
  return { ciudad: lugar, aforo: sede[1], entrada, bolsa: k.bolsa, produccion: Math.round(k.prod), marketing, jueces: [] }
}
export function tierDe(prest: number): Tier {
  const t = P.tiers.cortes
  return prest >= t.GOD ? 'GOD' : prest >= t.S ? 'S' : prest >= t.A ? 'A' : prest >= t.B ? 'B' : 'C'
}
export const nombreSede = (lugar: string, aforo: number): string => ciudad(lugar).sedes.find((s) => s[1] === aforo)?.[0] ?? 'Sede'
