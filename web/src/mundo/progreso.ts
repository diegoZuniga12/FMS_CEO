import { azar, conPeso, lim, r1 } from './azar'
import { ESTILO_ATRIBUTOS, fijarNivel, nivelDe, PESOS, sincronizar } from './carreras'
import { comp, edad } from './nucleo'
import { P } from './parametros'
import { ATRIBUTOS, type Atributo, type Carrera, type Ctx, type Persona, type Tier } from './tipos'

/**
 * Lo que cambia el nivel por competir: ganar a alguien mejor enseña, perder con alguien peor pesa, y un título
 * deja huella. Nunca sube todo a la vez: cada cambio se nota en unos pocos atributos.
 */
const ATRIBUTOS_POR_CAMBIO = 3

/** Cuanto más arriba, más cuesta subir. */
const margen = (nivel: number): number => lim((100 - nivel) / 22, 0.2, 1.1)

/** Reparte una subida o bajada de nivel entre unos pocos atributos; los de su estilo salen más. */
function repartir(c: Ctx, f: Persona, k: Carrera, nivel: number): void {
  const fuertes = ESTILO_ATRIBUTOS[f.style ?? ''] ?? []
  const libres: Atributo[] = [...ATRIBUTOS]
  sincronizar(f, k)
  for (let i = 0; i < ATRIBUTOS_POR_CAMBIO; i++) {
    const a = conPeso(c.m, libres, (x) => (fuertes.includes(x) ? 2 : 1))
    libres.splice(libres.indexOf(a), 1)
    k.at[a] = lim(k.at[a] + nivel / ATRIBUTOS_POR_CAMBIO / PESOS[a], 5, 99.5)
  }
  fijarNivel(f, k)
}

/** A quien representas le llevas la carrera: cada victoria le deja un poco más, y en racha más aún. Pasado su techo casi no suma. */
function plus(c: Ctx, f: Persona, k: Carrera): number {
  if (!c.m.cia.contratos.some((x) => x.f === f.id)) return 0
  const D = P.desarrollo
  return D.victoria * (1 + lim(k.t.racha - 1, 0, 6) * D.racha) * (f.nivel >= k.pot ? 0.2 : 1)
}

/** Después de una batalla. `sorpresa` va de 0 (ganó quien tenía que ganar) a 1 (nadie lo esperaba). */
export function aprender(c: Ctx, gana: Persona, pierde: Persona, tier: Tier, sorpresa: number): void {
  const D = P.desarrollo, cuanto = D.batalla * D.pesoTier[tier] * sorpresa
  const kg = c.m.carreras[gana.id], kp = c.m.carreras[pierde.id]
  if (!kg || !kp) return
  const joven = (k: Carrera): boolean => edad(k, c.anio) <= D.joven
  repartir(c, gana, kg, (cuanto + plus(c, gana, kg)) * margen(gana.nivel) * (joven(kg) ? 1.25 : 1))
  repartir(c, pierde, kp, -cuanto * D.derrota * (joven(kp) ? 0.8 : 1))
}

const subidaTitulo = (f: Persona, tier: Tier, parte: number): number => P.desarrollo.titulo[tier] * parte * margen(f.nivel)
/** Ganar una competencia. `parte` es menor si el título se reparte con un equipo. */
export function crecerPorTitulo(c: Ctx, f: Persona, k: Carrera, tier: Tier, parte = 1): void {
  repartir(c, f, k, subidaTitulo(f, tier, parte) * (0.8 + azar(c.m) * 0.4))
}

/** Foto de los atributos para comparar: se hace al cerrar cada año, antes de que el tiempo haga lo suyo. */
export function apuntarReferencia(c: Ctx, k: Carrera): void {
  k.ref = { a: c.anio, at: Object.fromEntries(ATRIBUTOS.map((a) => [a, r1(k.at[a])])) as Carrera['at'] }
}
/** Primera vez que se ve a alguien: se apunta de dónde parte. Los títulos ganados antes de que contaran se le reconocen ahora. */
export function ponerAlDia(c: Ctx, f: Persona, k: Carrera, inicio: readonly [nivel: number, fama: number]): void {
  if (k.ref) return
  k.ini ??= [inicio[0], inicio[1]]
  apuntarReferencia(c, k)
  if (k.retiro) return
  for (const h of k.hitos) { const t = h.tipo === 'titulo' ? comp(c.m, h.c)?.tier : undefined; if (t) crecerPorTitulo(c, f, k, t) }
}

/** Lo que ha cambiado cada atributo, y el nivel, desde la última foto. */
export function cambiosDe(f: Persona, k: Carrera): { desde: number; nivel: number; at: Partial<Record<Atributo, number>> } | null {
  if (!k.ref) return null
  const { a, at } = k.ref
  return { desde: a, nivel: f.nivel - Math.round(nivelDe(at)), at: Object.fromEntries(ATRIBUTOS.map((x) => [x, Math.round(k.at[x]) - Math.round(at[x])])) }
}
