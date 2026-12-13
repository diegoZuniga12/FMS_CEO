import type { Mundo } from './tipos'

/**
 * Azar propio del mundo, guardado en la partida: la misma partida da siempre lo mismo
 * y no toca Math.random, del que depende el motor de las FMS.
 */
export function azar(m: Mundo): number {
  m.azar = (m.azar + 0x6d2b79f5) | 0
  let t = Math.imul(m.azar ^ (m.azar >>> 15), 1 | m.azar)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const entre = (m: Mundo, a: number, b: number): number => a + azar(m) * (b - a)
export const entero = (m: Mundo, a: number, b: number): number => Math.floor(entre(m, a, b + 1))
export const prob = (m: Mundo, p: number): boolean => azar(m) < p
export const campana = (m: Mundo): number => Math.sqrt(-2 * Math.log(1 - azar(m))) * Math.cos(2 * Math.PI * azar(m))

export function elegir<T>(m: Mundo, lista: readonly T[]): T {
  if (!lista.length) throw new Error('No hay nada que elegir')
  return lista[Math.floor(azar(m) * lista.length)]!
}

export function mezclar<T>(m: Mundo, lista: readonly T[]): T[] {
  const l = [...lista]
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(azar(m) * (i + 1))
    ;[l[i], l[j]] = [l[j]!, l[i]!]
  }
  return l
}

/** Elige uno dando más opciones a los de más peso. */
export function conPeso<T>(m: Mundo, lista: readonly T[], peso: (x: T) => number): T {
  const pesos = lista.map((x) => Math.max(0, peso(x)))
  const total = pesos.reduce((a, x) => a + x, 0)
  if (!total) return elegir(m, lista)
  let r = azar(m) * total
  for (let i = 0; i < lista.length; i++) {
    r -= pesos[i]!
    if (r <= 0) return lista[i]!
  }
  return lista[lista.length - 1]!
}

/* ---------- números ---------- */
export const lim = (x: number, a = 0, b = 100): number => Math.max(a, Math.min(b, x))
export const r1 = (x: number): number => Math.round(x * 10) / 10
export const suma = (l: readonly number[]): number => l.reduce((a, x) => a + x, 0)
export const media = (l: readonly number[]): number => (l.length ? suma(l) / l.length : 0)

/** Número fijo a partir de un texto: sirve para que cada nombre real tenga siempre los mismos rasgos. */
export function hash(texto: string): number {
  let h = 2166136261
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) / 4294967296
}
