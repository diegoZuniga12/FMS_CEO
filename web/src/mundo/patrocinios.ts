import { conPeso, elegir, entre, lim, mezclar, prob } from './azar'
import { mejorarRelacion } from './alianzas'
import { misFms } from './ligas'
import { marcaEn, paisesConMarca } from './marketing'
import { bien, dinero, esElite, fallo, hoy, masDias, nombreOrg, noticia } from './nucleo'
import { capacidad } from './personal'
import type { Competencia, Ctx, Marca, MarcaFms, Organizacion, Resultado } from './tipos'

/**
 * Las marcas patrocinan a la FMS en cada país: los huecos son los de siempre, uno a uno en cada liga.
 * Aquí está el trabajo de la compañía: convencerlas, quitárselas a otras organizaciones y saber dónde ponerlas.
 */
export const BUSCA: Record<Marca['busca'], string> = { exposicion: 'que la vea mucha gente', prestigio: 'asociarse a algo prestigioso', cantera: 'apoyar a gente joven', internacional: 'estar en varios países', pais: 'fuerza en su país' }
const ENTRA = 0.72
const ENTRA_DE_RIVAL = 0.9

export const marca = (c: Ctx, id: string): Marca | undefined => c.m.marcas.find((x) => x.id === id)
/** Todas las marcas que lucen en tus ligas, con la liga donde están. */
export const marcasFms = (c: Ctx): { k: Competencia; m: MarcaFms }[] => misFms(c).flatMap((k) => c.fms.marcas(k.enlace!).flatMap((m) => (m ? [{ k, m }] : [])))
/** Ofertas para ligas nacionales que esperan hueco. */
const sueltas = (c: Ctx): MarcaFms[] => c.fms.ofertas('')

export type Situacion = { que: 'tuya'; k: Competencia; monto: number } | { que: 'oferta'; monto: number } | { que: 'rival'; o: string } | { que: 'libre' }
export function situacion(c: Ctx, b: Marca): Situacion {
  const suya = marcasFms(c).find((x) => x.m.nombre === b.nombre)
  if (suya) return { que: 'tuya', k: suya.k, monto: suya.m.monto }
  const oferta = sueltas(c).find((x) => x.nombre === b.nombre)
  if (oferta) return { que: 'oferta', monto: oferta.monto }
  const rival = c.m.patrocinios.find((p) => p.marca === b.id)
  return rival ? { que: 'rival', o: rival.de } : { que: 'libre' }
}

/** Tus ligas son el escaparate; World Series e Internacional, el mejor. */
const escaparate = (c: Ctx): number => misFms(c).reduce((a, k) => a + (esElite(k) ? 13 : 4), 0)
/** Lo bien que la FMS le encaja a una marca, de 0 a 100. */
export function encaje(c: Ctx, b: Marca): number {
  const { cia } = c.m
  const marcas = Object.keys(cia.marca).reduce((a, p) => a + marcaEn(c, p), 0)
  const publico = lim(marcas * 0.22 + escaparate(c) + c.empresa.stars * 7)
  const base = { exposicion: publico, prestigio: cia.prest, cantera: cia.perfil.cantera * 0.75 + cia.contratos.length * 3, internacional: paisesConMarca(c).length * 15 + c.empresa.stars * 4, pais: marcaEn(c, b.pais ?? 'España') * 1.2 }[b.busca]
  return Math.round(lim(base * 0.6 + cia.prest * 0.3 + (cia.perfil.fiab - 50) * 0.3))
}
/** Lo que pide para sentarse a hablar. Si ya está con otra organización, hay que convencerla más. */
export const pideMarca = (c: Ctx, b: Marca): number => Math.round(b.exigencia * (situacion(c, b).que === 'rival' ? ENTRA_DE_RIVAL : ENTRA))
/** Días hasta poder ir a por otra marca: se negocia de una en una, y con mejor equipo se tarda menos. */
export const esperaMarca = (c: Ctx): number => Math.max(0, (c.m.cia.busqueda ?? 0) - hoy(c))
const diasDeBusqueda = (c: Ctx): number => Math.round(75 - capacidad(c, 'negocio') * 0.5)
const MUCHAS_OFERTAS = 10

/** Tu equipo va a buscarla. Si sale bien, su oferta se suma a las que puedes colocar en cualquier país. */
export function buscarMarca(c: Ctx, id: string): Resultado {
  const b = marca(c, id)
  if (!b) return fallo('Esa marca no existe.')
  const s = situacion(c, b), nota = encaje(c, b), pide = pideMarca(c, b)
  if (s.que === 'tuya') return fallo(`${b.nombre} ya patrocina ${s.k.nombre}.`)
  if (s.que === 'oferta') return fallo(`Ya tienes una oferta de ${b.nombre} esperando hueco.`)
  if ((c.m.cia.vetos[id] ?? 0) > hoy(c)) return fallo(`${b.nombre} no quiere volver a hablar por ahora.`)
  if (esperaMarca(c)) return fallo(`Tu equipo acaba de cerrar otra marca. Podrá buscar la siguiente en ${esperaMarca(c)} días.`)
  if (nota < pide) { c.m.cia.vetos[id] = masDias(c, 60); return fallo(`${b.nombre} busca ${BUSCA[b.busca]} y todavía no ve ahí a la FMS (encajas ${nota} de ${pide}).`) }
  const o = c.fms.pedirOferta(b.nombre)
  if (!o) return fallo(`${b.nombre} no puede patrocinar a la FMS ahora mismo.`)
  c.m.cia.busqueda = masDias(c, diasDeBusqueda(c))
  if (s.que === 'rival') quitarsela(c, b, s.o)
  return bien(`${b.nombre} ofrece ${dinero(o.monto)} por jornada. ${c.fms.pretemporada ? 'Elige en qué país la pones.' : 'Podrás colocarla en la próxima pretemporada.'}`)
}
function quitarsela(c: Ctx, b: Marca, de: string): void {
  c.m.patrocinios = c.m.patrocinios.filter((p) => p.marca !== b.id)
  mejorarRelacion(c, de, -6, `Te llevas el patrocinio de ${b.nombre}`)
  noticia(c, 'negocio', 2, `${b.nombre} deja a ${nombreOrg(c, de)} para irse con la FMS.`, { o: de })
}

/** La mejor pareja de oferta y hueco libre: pesa lo que paga y que su ventaja funcione en esa liga. */
export function mejorColocacion(c: Ctx): { k: Competencia; hueco: number; m: MarcaFms } | null {
  if (!c.fms.pretemporada) return null
  const l = misFms(c).flatMap((k) => {
    const puestas = c.fms.marcas(k.enlace!), hueco = puestas.findIndex((x, i) => !x && i < c.fms.huecos)
    return hueco < 0 ? [] : c.fms.ofertas(k.enlace!).filter((m) => !puestas.some((x) => x?.sector === m.sector)).map((m) => ({ k, hueco, m, v: m.monto * (m.activo ? 1.5 : 1) }))
  })
  return l.sort((a, b) => b.v - a.v)[0] ?? null
}

/* ---------- el paso del tiempo ---------- */
export function mesMarcas(c: Ctx): void {
  const tuyas = new Set([...marcasFms(c).map((x) => x.m.nombre), ...sueltas(c).map((x) => x.nombre)])
  for (const p of c.m.patrocinios) {
    const b = marca(c, p.marca), o = c.m.orgs.find((x) => x.id === p.de)
    if (b && tuyas.has(b.nombre)) quitarsela(c, b, p.de)
    else if (o) o.caja += p.anual / 12
  }
  if (prob(c.m, 0.08 + c.m.cia.prest / 300 + capacidad(c, 'negocio') / 500)) ofrecerse(c)
}
/** Las marcas también llaman, si la FMS encaja con lo que buscan. */
function ofrecerse(c: Ctx): void {
  if (sueltas(c).length >= MUCHAS_OFERTAS) return
  const lista = c.m.marcas.filter((b) => situacion(c, b).que === 'libre' && encaje(c, b) >= b.exigencia * ENTRA && (c.m.cia.vetos[b.id] ?? 0) < hoy(c))
  if (!lista.length) return
  const b = conPeso(c.m, lista, (x) => encaje(c, x) + 10), o = c.fms.pedirOferta(b.nombre)
  if (o) noticia(c, 'empresa', 2, `${b.nombre} quiere patrocinar a la FMS: ${dinero(o.monto)} por jornada. Su oferta ya está con las demás.`)
}
/** A fin de año las marcas eligen con quién estar. Las que no colocaste pueden cansarse de esperar. */
export function anioMarcas(c: Ctx): void {
  c.m.patrocinios = c.m.patrocinios.filter((p) => p.hasta > hoy(c) && c.m.orgs.some((o) => o.id === p.de && o.activa))
  for (const b of mezclar(c.m, c.m.marcas)) {
    const s = situacion(c, b).que
    if (s === 'libre' && prob(c.m, 0.35)) repartir(c, b, 0)
    if (s === 'oferta' && prob(c.m, 0.2) && repartir(c, b, encaje(c, b))) c.fms.quitarOferta(b.nombre)
  }
}
/** Otra organización la firma si tiene nombre para ello y, cuando esperaba a la FMS, si le encaja más. */
function repartir(c: Ctx, b: Marca, contra: number): boolean {
  const fuerza = (o: Organizacion): number => Math.max(o.prest, o.pop)
  const aptas = c.m.orgs.filter((o) => o.activa && o.tipo !== 'agencia' && fuerza(o) >= Math.max(b.exigencia * 0.8, contra) && c.m.patrocinios.filter((p) => p.de === o.id).length < 3)
  if (!aptas.length) return false
  const o: Organizacion = elegir(c.m, aptas)
  const anual = Math.round((b.ppto * 0.1 * (fuerza(o) / 100) ** 1.5) / 100) * 100
  c.m.patrocinios.push({ id: c.nuevoId('b'), marca: b.id, de: o.id, anual, desde: hoy(c), hasta: hoy(c) + Math.round(entre(c.m, 1, 3)) * 366 })
  if (contra) noticia(c, 'negocio', 2, `${b.nombre} se cansa de esperar a la FMS y firma con ${o.nombre}.`, { o: o.id })
  else if (b.ppto > 180000) noticia(c, 'negocio', 1, `${b.nombre} patrocinará a ${o.nombre}.`, { o: o.id })
  return true
}
