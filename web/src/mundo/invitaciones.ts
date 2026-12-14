import { entre, lim, prob } from './azar'
import { valorActual } from './carreras'
import { mercadoDe } from './datos/ciudades'
import { IDENTIDADES } from './datos/textos'
import { activos, edad, hoy, pesoTier, relacion, YO } from './nucleo'
import type { Carrera, Competencia, Ctx, Persona } from './tipos'

/** Cómo responde alguien a una invitación, y por qué. */
export interface Respuesta { p: number; motivo: string; imposible?: boolean }

/** Cuánto impone alguien en la escena: las figuras se guardan para lo grande. */
export const estatura = (f: Persona, k: Carrera): number => lim(f.fama * 0.5 + f.nivel * 0.3 + (k.elo - 1000) / 45 - 14)
export function permitido(k: Competencia, f: Persona): boolean {
  const suyo = mercadoDe(f.country)
  if (k.pais) return suyo === k.pais
  return !k.paises || k.paises.includes(suyo) || k.paises.includes(f.country)
}

/** Tu gente: quien representas y quien está fichado esta temporada en una de tus ligas. */
export const esMio = (c: Ctx, id: string): boolean => c.m.cia.contratos.some((x) => x.f === id) || !!c.enMisLigas(id)
/**
 * ¿Va por su cuenta a unders, circuitos y competencias pequeñas? Quien está fichado en tus ligas, solo si le das permiso;
 * quien solo representas sale a foguearse mientras no le pidas que pare.
 */
export const conPermiso = (c: Ctx, id: string): boolean => {
  const { permisos, quietos, contratos } = c.m.cia
  return c.enMisLigas(id) ? !!permisos?.includes(id) : !(quietos?.includes(id) && contratos.some((x) => x.f === id))
}
/** Una competencia grande de otra casa: quiere a tu gente para crecer, así que te la tiene que pedir. A Red Bull se va por clasificación. */
export const esRival = (k: Competencia): boolean => !k.enlace && k.org !== YO && pesoTier(k.tier) >= 3
function autorizado(c: Ctx, k: Competencia, id: string): boolean {
  if (k.enlace?.startsWith('rb_') || k.org === YO || k.ed?.permiso?.includes(id)) return true
  return esRival(k) ? !esMio(c, id) || (!!c.enMisLigas(id) && conPermiso(c, id)) : conPermiso(c, id)
}

function impedimento(c: Ctx, k: Competencia, f: Persona, q: Carrera): string | null {
  if (q.retiro) return 'ya no compite'
  if (q.baja && q.baja.hasta > hoy(c) + 12) return `no puede: ${q.baja.que}`
  if (f.exclusivo && f.exclusivo.hasta >= c.anio && f.exclusivo.org !== k.org && relacion(c.m, f.exclusivo.org, k.org) < 25) return 'tiene exclusividad con otra organización'
  return null
}
export function responder(c: Ctx, k: Competencia, f: Persona, q: Carrera): Respuesta {
  const no = impedimento(c, k, f, q) ?? (autorizado(c, k, f.id) ? null : 'no tiene tu permiso')
  if (no) return { p: 0, motivo: no, imposible: true }
  if (k.ed?.permiso?.includes(f.id)) return { p: 1, motivo: 'le has dado permiso' }
  return ganas(k, f, q)
}
/** Si quiere ir, sin contar impedimentos. */
function ganas(k: Competencia, f: Persona, q: Carrera): Respuesta {
  const identidad = IDENTIDADES[k.ident].gusta.includes(q.per) ? 9 : q.ident === k.ident ? 11 : -3
  const meta = (q.meta === 'gloria' && k.prest > 70) || (q.meta === 'internacional' && !k.pais) || (q.meta === 'respeto' && k.cred > 76) || (q.meta === 'dinero' && k.bolsa > 15000) ? 8 : 0
  const bolsa = Math.log10(Math.max(1, k.bolsa / 2500)) * 7
  const cansancio = q.fat * 0.22 + Math.max(0, q.t.ev - 9) * 2.4
  const saldo = k.prest * 0.55 + k.pop * 0.2 + k.cred * 0.14 + identidad + meta + bolsa - estatura(f, q) * 0.92 - cansancio
  const motivo = saldo > 0 ? (meta ? 'encaja con lo que busca' : 'le interesa')
    : cansancio > 14 ? 'lleva demasiados eventos seguidos'
    : identidad < 0 ? `no le va el estilo «${IDENTIDADES[k.ident].nombre.toLowerCase()}»`
    : k.prest < 50 ? 'la competencia se le queda pequeña' : 'pide más dinero'
  return { p: lim(1 / (1 + Math.exp(-saldo / 8)), 0.01, 0.97), motivo }
}

/** Cómo de apetecible es alguien para una competencia concreta. */
export function interes(k: Competencia, f: Persona, q: Carrera): number {
  const fama = k.ident === 'espectaculo' ? 0.75 : k.ident === 'tecnica' || k.ident === 'underground' ? 0.12 : 0.32
  const cantera = k.ident === 'juvenil' ? (f.fama < 74 ? 14 : -12) : 0
  return valorActual(f, q) * (1 - fama * 0.6) + f.fama * fama + (f.hype ?? 40) * 0.1 + cantera
}

/** Hasta dónde de su lista mira una competencia, y cuánta gente te pide como mucho de una vez. */
const ALCANCE = 1.5, MAX_PEDIDOS = 6
export interface Convocados { dentro: string[]; no: string[] }
/** Llena un cartel: primero los clasificados y los elegidos, luego por interés, y cada cual decide si va. */
export function convocar(c: Ctx, k: Competencia, plazas: number, fijos: readonly string[] = []): Convocados {
  const dentro: string[] = [], no: string[] = []
  const paises = new Map<string, number>()
  const tope = k.pais ? plazas : Math.max(3, Math.ceil(plazas / 3))
  const preguntar = (f: Persona, q: Carrera): void => {
    if (prob(c.m, responder(c, k, f, q).p)) {
      const p = mercadoDe(f.country)
      dentro.push(f.id)
      paises.set(p, (paises.get(p) ?? 0) + 1)
    } else if (f.fama >= 80 && autorizado(c, k, f.id)) no.push(f.id)
  }
  for (const id of fijos) {
    const f = c.persona(id), q = c.m.carreras[id]
    if (f && q && !dentro.includes(id) && dentro.length < plazas) preguntar(f, q)
  }
  const lista = activos(c)
    .filter(({ f, k: q }) => !fijos.includes(f.id) && permitido(k, f) && (!k.edadMax || edad(q, c.anio) <= k.edadMax))
    .map(({ f, k: q }) => ({ f, q, v: interes(k, f, q) + entre(c.m, -9, 9) - q.t.ev * 0.7 }))
    .sort((a, b) => b.v - a.v)
  for (const { f, q } of lista) {
    if (dentro.length >= plazas) break
    if ((paises.get(mercadoDe(f.country)) ?? 0) < tope) preguntar(f, q)
  }
  return { dentro, no }
}

/** A quién de los tuyos llamaría una competencia grande: gente de su nivel que además quiere ir. */
export function pretendidos(c: Ctx, k: Competencia): string[] {
  if (!esRival(k)) return []
  return activos(c)
    .filter(({ f, k: q }) => permitido(k, f) && (!k.edadMax || edad(q, c.anio) <= k.edadMax))
    .sort((a, b) => interes(k, b.f, b.k) - interes(k, a.f, a.k)).slice(0, Math.ceil(k.plazas * ALCANCE))
    .filter(({ f, k: q }) => !autorizado(c, k, f.id) && !c.m.cia.quietos?.includes(f.id) && !impedimento(c, k, f, q) && ganas(k, f, q).p >= 0.4).slice(0, MAX_PEDIDOS).map(({ f }) => f.id)
}

/** Países con tres o más dispuestos: sirve para las competencias por equipos. */
export function convocarEquipos(c: Ctx, k: Competencia, cuantos: number): Convocados {
  const grupos = new Map<string, { id: string; v: number }[]>()
  const no: string[] = []
  for (const { f, k: q } of activos(c)) {
    if (!permitido(k, f)) continue
    const r = responder(c, k, f, q)
    if (!prob(c.m, r.p)) { if (f.fama >= 82 && !r.imposible) no.push(f.id); continue }
    grupos.set(f.country, [...(grupos.get(f.country) ?? []), { id: f.id, v: interes(k, f, q) + entre(c.m, -5, 5) }])
  }
  const total = (g: { v: number }[]): number => g.reduce((s, x) => s + x.v, 0)
  const mejores = [...grupos.values()].filter((g) => g.length >= 3).map((g) => g.sort((a, b) => b.v - a.v).slice(0, 3)).sort((a, b) => total(b) - total(a))
  const n = mejores.length >= cuantos ? cuantos : mejores.length >= 4 ? 4 : 0
  return { dentro: mejores.slice(0, n).flat().map((x) => x.id), no: no.slice(0, 12) }
}
