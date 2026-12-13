import { lim, media } from './azar'
import { mercadoDe } from './datos/ciudades'
import { alcanza, cobrar, pagar } from './finanzas'
import { bien, comp, dinero, esElite, esFms, fallo, hoy } from './nucleo'
import { ELITE, P } from './parametros'
import { capacidad } from './personal'
import { mercado, notarEvento } from './publico'
import type { Combate, Competencia, Ctx, CuentaLiga, Organizacion, Resultado } from './tipos'

/**
 * Tus competencias son las FMS. El motor de siempre las juega (fichajes, cruces, sedes, jurado);
 * aquí está lo que la compañía puede hacer por ellas y lo que ellas dejan a la compañía.
 */
export const misFms = (c: Ctx): Competencia[] => c.m.comps.filter((k) => k.propia && k.activa && esFms(k) && c.enlazadas.has(k.enlace!))
export const nacionales = (c: Ctx): Competencia[] => misFms(c).filter((k) => !esElite(k))
export const proximaFecha = (c: Ctx, k: Competencia): number | undefined => (k.ed && !k.ed.fin && k.ed.a === c.anio ? k.ed.dias.slice(k.ed.i).find((d) => d >= c.dia) : undefined)

/* ---------- la cima: World Series e Internacional ---------- */
export interface Puerta { clave: string; nombre: string; txt: string; que: string; hay: number; de: number; abierta: boolean; activa: boolean; k?: Competencia }
/** Lo que hace falta para organizar cada una y en qué punto estás. Son las reglas de siempre. */
export const puertasElite = (c: Ctx): Puerta[] => ELITE.map((e) => {
  const hay = e.pide === 'estrellas' ? c.empresa.stars : nacionales(c).length
  return { clave: e.clave, nombre: e.nombre, txt: e.txt, que: e.pide === 'estrellas' ? 'estrellas' : 'ligas nacionales', hay: Math.min(hay, e.de), de: e.de, abierta: hay >= e.de, activa: c.enlazadas.has(e.clave), k: c.m.comps.find((k) => k.enlace === e.clave) }
})

/* ---------- producción ---------- */
export const costoMejora = (k: Competencia): number => Math.round(((2500 + k.prod ** 2 * 1.6) * (esElite(k) ? 3 : 1)) / 100) * 100
export const gananciaMejora = (c: Ctx, k: Competencia): number => Math.round((100 - k.prod) * 0.14 * (0.6 + capacidad(c, 'produccion') / 110) * 10) / 10
export const esperaMejora = (c: Ctx, k: Competencia): number => Math.max(0, (k.mejora ?? -999) + P.fms.esperaMejora - hoy(c))
/** Mejor escenario, luces y emisión: sube la nota, el público y el prestigio de esa FMS. */
export function mejorarProduccion(c: Ctx, id: string): Resultado {
  const k = comp(c.m, id)
  if (!k || !misFms(c).includes(k)) return fallo('Esa liga no está activa esta temporada.')
  const espera = esperaMejora(c, k), costo = costoMejora(k), sube = gananciaMejora(c, k)
  if (espera) return fallo(`El equipo todavía está montando la última mejora. Espera ${espera} días.`)
  if (k.prod > 96) return fallo(`La producción de ${k.nombre} ya no puede mejorar más.`)
  if (!alcanza(c, costo)) return fallo(`Cuesta ${dinero(costo)} y no llegas.`)
  pagar(c, 'produccion', costo)
  k.prod = lim(k.prod + sube)
  k.mejora = hoy(c)
  return bien(`${k.nombre} estrena producción: sube a ${Math.round(k.prod)} por ${dinero(costo)}.`)
}
/** Sin inversión, la puesta en escena se va quedando en lo que tu equipo sabe mantener. */
export function anioProduccion(c: Ctx): void {
  const casa = 46 + capacidad(c, 'produccion') * 0.4
  for (const k of misFms(c)) k.prod = lim(k.prod + (casa + (esElite(k) ? 14 : 0) - k.prod) * 0.16)
}

/* ---------- lo que deja cada jornada ---------- */
/** Promoción de las campañas en marcha para esta liga, repartida entre sus fechas. */
export function apoyo(c: Ctx, k: Competencia): number {
  const total = c.m.cia.campanas.filter((x) => x.objetivo === 'evento' && x.ref === k.id && x.ini <= hoy(c) && x.fin >= hoy(c) - 30).reduce((a, x) => a + x.ppto * (x.alcance / Math.max(1, x.esperado)), 0)
  return total * 0.6
}
/** Lo que apunta la compañía de una liga este año: taquilla, marcas, producción y merchandising. */
export function cuentaDe(c: Ctx, clave: string): CuentaLiga {
  const { cuentas } = c.m.cia, hay = cuentas[clave]
  return hay?.a === c.anio ? hay : (cuentas[clave] = { a: c.anio, taquilla: 0, patrocinio: 0, produccion: 0, merch: 0 })
}
export const merchandising = (c: Ctx, k: Competencia, pais: string, asist: number): number => Math.round(asist * 1.3 * (k.prest / 100) * (mercado(c, pais).compra / 60) * (0.35 + capacidad(c, 'produccion') / 130))
export function trasJornada(c: Ctx, k: Competencia, j: { pais: string; asist: number; bats: readonly Combate[]; hype: number }): void {
  const { cia } = c.m
  const nota = media(j.bats.map((b) => (b.pa + b.pb) / 2))
  const merch = merchandising(c, k, mercadoDe(j.pais), j.asist)
  cobrar(c, 'merchandising', merch)
  cuentaDe(c, k.enlace!).merch += merch
  // una liga con hype gana público para siempre, y sus jornadas llenan (o cansan) el país como las de cualquiera
  k.pop = lim(k.pop + (j.hype - 55) * 0.012)
  if (j.asist) notarEvento(c, j.pais, j.asist, nota)
  // quien va (o lo ve desde casa) se queda con el nombre de la FMS
  const pais = mercadoDe(j.pais), saben = cia.marca[pais] ?? 0
  cia.marca[pais] = Math.round(saben + Math.max(j.asist, k.pop * 25) * P.fms.recuerdo * (1 - saben / P.fms.topeMarca))
  cia.perfil.prod = lim(cia.perfil.prod + (nota - 6) * 0.16 + (k.prod - 55) * 0.012)
  cia.perfil.fiab = lim(cia.perfil.fiab + 0.12)
  for (const x of cia.contratos) if (j.bats.some((b) => b.a === x.f || b.b === x.f)) x.hechas++
}

/** Ligas tuyas que se disputan el mismo público que las de otra organización. */
export const choques = (c: Ctx, o: Organizacion): number => nacionales(c).filter((k) => c.m.comps.some((x) => x.org === o.id && x.activa && x.pais === k.pais && Math.abs(x.prest - k.prest) < 10)).length

