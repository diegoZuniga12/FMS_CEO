import { campana, conPeso, elegir, entero, entre, lim, mezclar, prob, r1 } from './azar'
import { tierDe } from './cuentas'
import { CIUDADES, ciudadesDe } from './datos/ciudades'
import { COLORES, PIEZAS_COMP, PIEZAS_ORG } from './datos/textos'
import { programar } from './competencias'
import { activos, dineroK, hoy, noticia, org, pesoTier, YO } from './nucleo'
import { P } from './parametros'
import { mercado } from './publico'
import type { Carrera, Competencia, Ctx, Estrategia, Formato, Identidad, Organizacion, Persona } from './tipos'

export const compsDe = (c: Ctx, o: string): Competencia[] => c.m.comps.filter((k) => k.org === o && k.activa)
/** Lo que una organización quiere tener guardado antes de arriesgar. */
export const colchon = (o: Organizacion): number => 35000 + o.prest * 1500
/** Marcas, ayudas y acuerdos que entran cada mes según lo conocida que es. */
export const ingresoMensual = (o: Organizacion): number => (2700 * Math.exp(Math.max(o.prest, o.pop * 0.95) / 21.5) * (0.62 + o.staff.mkt / 130)) / 12
const gastoMensual = (c: Ctx, o: Organizacion): number => 500 + compsDe(c, o.id).length * 160 + o.prest * 20 + o.talento.length * 130 + Math.max(0, o.caja - colchon(o) * 2) * 0.018

const BOLSA_MAX = { GOD: 220000, S: 110000, A: 45000, B: 18000, C: 7000 } as const

/* ---------- cada mes ---------- */
export function mesOrganizaciones(c: Ctx): void {
  for (const o of c.m.orgs) {
    if (!o.activa) continue
    o.caja += ingresoMensual(o) * entre(c.m, 0.8, 1.2) - gastoMensual(c, o) + (o.tipo === 'agencia' ? comisiones(c, o) : 0)
    o.rojos = o.caja < 0 ? o.rojos + 1 : 0
    if (o.rojos >= P.orgs.quiebraMeses) { quebrar(c, o); continue }
    if (o.rojos > 0) { if (o.rojos % 2) recortar(c, o); continue }
    if (prob(c.m, P.orgs.decisiones)) decidir(c, o)
    if (o.tipo === 'agencia' && prob(c.m, 0.4)) ficharTalento(c, o)
  }
  relacionarse(c)
}
const comisiones = (c: Ctx, o: Organizacion): number => o.talento.reduce((a, id) => a + ((c.persona(id)?.fama ?? 0) / 100) ** 3 * 950, 0)

type Decision = (c: Ctx, o: Organizacion) => boolean
const DECISIONES: Record<string, Decision> = {
  premios(c, o) {
    const k = conPeso(c.m, compsDe(c, o.id), (x) => x.prest)
    const tope = BOLSA_MAX[k.tier]
    if (k.bolsa >= tope) return false
    const antes = k.bolsa
    k.bolsa = Math.round(Math.min(tope, k.bolsa * entre(c.m, 1.12, 1.4) + 500) / 100) * 100
    noticia(c, 'negocio', pesoTier(k.tier) >= 4 ? 2 : 1, `${o.nombre} sube la bolsa de ${k.nombre} de ${dineroK(antes)} a ${dineroK(k.bolsa)}.`, { c: k.id, o: o.id })
    return true
  },
  produccion(c, o) {
    const k = conPeso(c.m, compsDe(c, o.id), (x) => Math.max(1, 96 - x.prod))
    if (k.prod > 94) return false
    const sube = entre(c.m, 3, 8)
    o.caja -= sube * (300 + k.prod * 28)
    k.prod = lim(k.prod + sube, 0, 97)
    if (sube > 5) noticia(c, 'negocio', 1, `${k.nombre} renueva escenario y emisión: ${o.nombre} apuesta por la producción.`, { c: k.id, o: o.id })
    return true
  },
  marketing(c, o) {
    const k = conPeso(c.m, compsDe(c, o.id), (x) => Math.max(1, x.prest - x.pop + 25))
    const gasto = 1500 + k.prest * 110
    o.caja -= gasto
    k.pop = lim(k.pop + (entre(c.m, 0.8, 3) * (0.6 + o.staff.mkt / 140)) * (1 - k.pop / 125))
    return true
  },
  equipo(c, o) {
    const area = elegir(c.m, ['ges', 'mkt', 'dep'] as const)
    if (o.staff[area] > 88) return false
    o.caja -= 2500 + o.staff[area] * 90
    o.staff[area] = lim(o.staff[area] + entre(c.m, 2, 6), 0, 95)
    return true
  },
  credibilidad(c, o) {
    const k = conPeso(c.m, compsDe(c, o.id), (x) => 100 - x.cred)
    if (k.cred > 90) return false
    o.caja -= 1800
    k.cred = lim(k.cred + entre(c.m, 1.5, 4))
    noticia(c, 'competencia', 1, `${k.nombre} cambia su sistema de votación para dar más garantías.`, { c: k.id, o: o.id })
    return true
  },
  crear: (c, o) => crearFilial(c, o),
  formato: (c, o) => cambiarFormato(c, o),
  exclusiva: (c, o) => firmarEstrella(c, o),
  aliarse(c, o) {
    const otras = c.m.orgs.filter((x) => x.activa && x.id !== o.id && (o.rel[x.id] ?? 0) > 5 && (o.rel[x.id] ?? 0) < 75)
    if (!otras.length) return false
    const x = elegir(c.m, otras)
    mover(o, x, 14)
    for (const k of [...compsDe(c, o.id), ...compsDe(c, x.id)]) k.pop = lim(k.pop + 0.6)
    noticia(c, 'negocio', 1, `${o.nombre} y ${x.nombre} acuerdan colaborar esta temporada.`, { o: o.id })
    return true
  },
}
const GUSTOS: Record<Estrategia, Partial<Record<keyof typeof DECISIONES, number>>> = {
  expansion: { crear: 5, marketing: 3, premios: 2, exclusiva: 2, equipo: 2, produccion: 1, aliarse: 1 }, prestigio: { premios: 4, produccion: 3, credibilidad: 3, exclusiva: 1, equipo: 2, crear: 0.6, aliarse: 1 },
  rentabilidad: { marketing: 4, equipo: 3, aliarse: 2, premios: 1, formato: 1 }, cantera: { credibilidad: 3, equipo: 2, marketing: 2, crear: 1.5, aliarse: 3, premios: 1 },
  raices: { credibilidad: 4, aliarse: 2, premios: 2, marketing: 1, formato: 0.4, equipo: 1 }, espectaculo: { produccion: 5, exclusiva: 2, marketing: 3, premios: 2, formato: 1.5, crear: 1 },
}
function decidir(c: Ctx, o: Organizacion): void {
  const sobra = o.caja - colchon(o)
  if (sobra < 0 || !compsDe(c, o.id).length) return
  const gustos = GUSTOS[o.estr]
  const posibles = Object.entries(gustos).filter(([q]) => q !== 'crear' || sobra > 90000)
  const que = conPeso(c.m, posibles, (x) => x[1] ?? 0)[0]
  if (DECISIONES[que]!(c, o)) o.objetivo = OBJETIVO[que] ?? o.objetivo
}
const OBJETIVO: Record<string, string> = {
  premios: 'Pagar más para atraer a los mejores', produccion: 'Dar un salto de producción', marketing: 'Ganar público', equipo: 'Reforzar su equipo', credibilidad: 'Recuperar credibilidad', crear: 'Abrir nuevas competencias', formato: 'Encontrar un formato que funcione', exclusiva: 'Atar a una figura', aliarse: 'Sumar socios',
}

/* ---------- decisiones grandes ---------- */
const FORMATOS: readonly Formato[] = ['eliminacion', 'cartelera', 'liga', 'eliminacion']
export const IDENT_DE: Record<Estrategia, readonly Identidad[]> = {
  expansion: ['profesional', 'juvenil'], prestigio: ['prestigiosa', 'tecnica'], rentabilidad: ['espectaculo', 'profesional'], cantera: ['juvenil', 'tecnica'], raices: ['underground', 'tradicional'], espectaculo: ['espectaculo', 'experimental', 'equipos'],
}
export interface DatosComp { nombre: string; siglas: string; color: string; org: string; pais: string | null; ciudad: string; ident: Identidad; formato: Formato; plazas: number; bolsa: number; mes: number; fechas?: number; edadMax?: number }
export function nuevaCompetencia(c: Ctx, d: DatosComp, n: { prest: number; pop: number; cred: number; prod: number }): Competencia {
  const k: Competencia = {
    ...d, id: c.nuevoId('c'), fundada: c.anio, ...n, nivel: 0, tier: tierDe(n.prest), fechas: d.fechas ?? 1, activa: true, causas: ['Acaba de nacer'], hist: [],
    audiencia: audienciaDe(d.ident),
  }
  c.m.comps.push(k)
  return k
}
export function audienciaDe(i: Identidad): Competencia['audiencia'] {
  if (i === 'espectaculo' || i === 'equipos') return { jovenes: 70, clasicos: 42, casuales: 68 }
  if (i === 'underground' || i === 'tecnica') return { jovenes: 52, clasicos: 78, casuales: 18 }
  if (i === 'juvenil' || i === 'experimental') return { jovenes: 74, clasicos: 50, casuales: 26 }
  return { jovenes: 58, clasicos: 66, casuales: 46 }
}
const siglasDe = (n: string): string => n.split(/\s+/).filter((x) => x.length > 2 || /\d/.test(x)).map((x) => x[0]!.toUpperCase()).join('').slice(0, 3) || n.slice(0, 3).toUpperCase()

function crearFilial(c: Ctx, o: Organizacion): boolean {
  const suyas = compsDe(c, o.id)
  if (suyas.length >= 4 || c.m.comps.filter((k) => k.activa).length >= 52) return false
  const cubiertos = new Set(suyas.map((k) => k.pais))
  const destino = conPeso(c.m, c.m.mercados.filter((x) => !cubiertos.has(x.pais)), (x) => x.interes ** 2 * (x.saturacion < 30 ? 1 : 0.4))
  const lugar = elegir(c.m, ciudadesDe(destino.pais))
  const ident = elegir(c.m, IDENT_DE[o.estr])
  const formato = ident === 'espectaculo' ? 'cartelera' : elegir(c.m, FORMATOS)
  const base = o.nombre.replace(/ (Batalla|Battles?|MC|Live)$/, '')
  const nombre = libre(c, [`${base} ${destino.pais}`, `${elegir(c.m, PIEZAS_COMP)} ${base} ${destino.pais}`, `${elegir(c.m, PIEZAS_COMP)} ${base} ${lugar.nombre}`])
  if (!nombre) return false
  o.caja -= 22000 + o.prest * 250
  const k = nuevaCompetencia(c, { nombre, siglas: siglasDe(nombre), color: o.color, org: o.id, pais: destino.pais, ciudad: lugar.nombre, ident, formato, plazas: formato === 'liga' ? 8 : formato === 'cartelera' ? 10 : 16, fechas: formato === 'liga' ? 7 : 1, bolsa: Math.round((1500 + o.prest * 70) / 100) * 100, mes: entero(c.m, 2, 11) },
    { prest: r1(o.prest * 0.5), pop: r1(o.pop * 0.48), cred: lim(o.fiab - 8), prod: r1(28 + o.prest * 0.4) })
  if (!o.mercados.includes(destino.pais)) o.mercados.push(destino.pais)
  o.hitos.push({ a: c.anio, txt: `Crea ${k.nombre}` })
  if (c.dia < 250) programar(c, k)
  noticia(c, 'negocio', 2, `${o.nombre} se expande: nace ${k.nombre}, con sede en ${lugar.nombre}.`, { c: k.id, o: o.id })
  return true
}
const libre = (c: Ctx, nombres: string[]): string | undefined => nombres.find((n) => !c.m.comps.some((k) => k.nombre === n))

function cambiarFormato(c: Ctx, o: Organizacion): boolean {
  const k = compsDe(c, o.id).find((x) => !x.enlace && x.hist.length >= 2 && x.hist.at(-1)!.nota < 6.2 && (!x.ed || x.ed.fin))
  if (!k) return false
  const nuevo = elegir(c.m, FORMATOS.filter((x) => x !== k.formato))
  k.formato = nuevo
  k.plazas = nuevo === 'liga' ? 8 : nuevo === 'cartelera' ? 10 : 16
  k.fechas = nuevo === 'liga' ? 7 : 1
  k.cred = lim(k.cred - 2); k.pop = lim(k.pop + entre(c.m, -1, 4))
  o.hitos.push({ a: c.anio, txt: `Cambia el formato de ${k.nombre}` })
  noticia(c, 'competencia', 2, `${k.nombre} cambia de formato tras dos ediciones flojas.`, { c: k.id, o: o.id })
  return true
}
/** Exclusividad con una figura: no podrá competir en otro sitio sin permiso. */
function firmarEstrella(c: Ctx, o: Organizacion): boolean {
  if (o.prest < 45 || o.talento.length >= 5) return false
  const lista = activos(c).filter(({ f, k }) => libreDe(c, f, k) && f.fama > 68 && !c.enMisLigas(f.id) && (o.mercados.includes(f.country) || o.prest > 70)).sort((a, b) => b.f.fama - a.f.fama).slice(0, 14)
  if (!lista.length) return false
  const { f, k } = elegir(c.m, lista)
  const precio = (f.fama / 100) ** 4 * 60000
  if (o.caja - colchon(o) < precio || !prob(c.m, lim(0.2 + (o.prest - f.fama * 0.7) / 70 + (k.meta === 'dinero' ? 0.2 : 0), 0.05, 0.8))) return false
  o.caja -= precio
  const hasta = c.anio + entero(c.m, 1, 2)
  f.exclusivo = { org: o.id, hasta }
  k.rep_org = { org: o.id, hasta, excl: true }
  o.talento.push(f.id)
  k.hitos.push({ a: c.anio, d: c.dia, tipo: 'contrato', txt: `Firma en exclusiva con ${o.nombre} hasta ${hasta}` })
  noticia(c, 'fichaje', f.fama > 84 ? 3 : 2, `${o.nombre} firma en exclusiva a ${f.name} hasta ${hasta}: no podrá competir en otras ligas.`, { f: f.id, o: o.id })
  return true
}
export const libreDe = (c: Ctx, f: Persona, k: Carrera): boolean => !k.rep_org && !k.retiro && !f.exclusivo && !c.m.cia.contratos.some((x) => x.f === f.id)
/** Las agencias buscan talento por su cuenta, también el que tú estás mirando. */
function ficharTalento(c: Ctx, o: Organizacion): void {
  const tope = 4 + Math.round(o.prest / 9)
  if (o.talento.length >= tope || o.caja < 15000) return
  const joven = o.estr === 'cantera'
  const lista = activos(c).filter(({ f, k }) => libreDe(c, f, k) && (joven ? c.anio - k.nace <= 23 && k.pot > 78 : f.fama > 62)).map((x) => ({ ...x, v: (joven ? x.k.pot : x.f.fama) + entre(c.m, -14, 14) })).sort((a, b) => b.v - a.v)
  const x = lista[0]
  if (!x || !prob(c.m, lim(0.55 + (o.prest - x.f.fama * 0.6) / 60, 0.25, 0.9))) return
  const hasta = c.anio + entero(c.m, 1, 3)
  x.k.rep_org = { org: o.id, hasta, excl: false }
  o.talento.push(x.f.id)
  o.caja -= 600 + (x.f.fama / 100) ** 3 * 9000
  x.k.hitos.push({ a: c.anio, d: c.dia, tipo: 'contrato', txt: `${o.nombre} pasa a representarle` })
  noticia(c, 'fichaje', x.f.fama > 82 ? 2 : 1, `${o.nombre} pasa a representar a ${x.f.name}${joven ? `, de ${c.anio - x.k.nace} años` : ''}.`, { f: x.f.id, o: o.id })
}

/* ---------- problemas ---------- */
function recortar(c: Ctx, o: Organizacion): void {
  const suyas = compsDe(c, o.id)
  if (!suyas.length) return
  const floja = [...suyas].sort((a, b) => a.prest - b.prest)[0]!
  if (suyas.length > 1 && !floja.enlace && o.rojos >= 4 && (!floja.ed || floja.ed.fin)) { cerrarComp(c, floja, 'no salen las cuentas'); return }
  for (const k of suyas) { k.bolsa = Math.round((k.bolsa * 0.82) / 100) * 100; k.prod = lim(k.prod - 2.5, 12) }
  o.objetivo = 'Cuadrar las cuentas'
  if (o.rojos === 3) noticia(c, 'crisis', o.prest > 55 ? 2 : 1, `${o.nombre} recorta premios y producción: lleva meses en números rojos.`, { o: o.id })
}
export function cerrarComp(c: Ctx, k: Competencia, por: string): void {
  k.activa = false
  k.cerrada = { a: c.anio, por }
  if (k.ed && !k.ed.fin) { k.ed.fin = true; k.ed.cancelada = por }
  noticia(c, 'crisis', pesoTier(k.tier) >= 3 ? 3 : 2, `Desaparece ${k.nombre} tras ${Math.max(1, c.anio - k.fundada)} años: ${por}.`, { c: k.id })
}
export function liberar(c: Ctx, o: Organizacion): void {
  for (const id of o.talento) { const f = c.persona(id), k = c.m.carreras[id]; if (f?.exclusivo?.org === o.id) f.exclusivo = undefined; if (k?.rep_org?.org === o.id) k.rep_org = undefined }
  o.talento = []
}
function quebrar(c: Ctx, o: Organizacion): void {
  const compradora = c.m.orgs.filter((x) => x.activa && x.id !== o.id && x.tipo !== 'agencia' && x.caja > colchon(x) && compsDe(c, x.id).length < P.orgs.maxComps).sort((a, b) => b.caja - a.caja)[0]
  const suyas = compsDe(c, o.id)
  const salvables = suyas.filter((k) => k.enlace || (k.prest > 42 && compradora))
  // las que juega el motor de siempre no pueden desaparecer: si nadie compra, un rescate las mantiene
  if (salvables.some((k) => k.enlace) && !compradora) { o.caja = 20000; o.rojos = 0; o.prest = lim(o.prest - 8); o.staff.ges = entre(c.m, 45, 75); noticia(c, 'crisis', 2, `${o.nombre} se salva de la quiebra con una dirección nueva.`, { o: o.id }); return }
  o.activa = false
  o.cerrada = { a: c.anio, por: 'Quiebra' }
  o.hitos.push({ a: c.anio, txt: 'Cierra por quiebra' })
  liberar(c, o)
  noticia(c, 'crisis', 3, `${o.nombre} quiebra tras ${Math.max(1, c.anio - o.fundada)} años.${compradora && salvables.length ? ` ${compradora.nombre} se queda con ${salvables.map((k) => k.nombre).join(', ')}.` : ''}`, { o: o.id })
  for (const k of suyas) {
    if (!salvables.includes(k)) { cerrarComp(c, k, `la quiebra de ${o.nombre}`); continue }
    k.org = compradora!.id
    compradora!.caja -= 4000 + k.prest * 220
    compradora!.hitos.push({ a: c.anio, txt: `Compra ${k.nombre}` })
  }
}

/* ---------- relaciones ---------- */
export function mover(a: Organizacion, b: Organizacion, d: number): void {
  a.rel[b.id] = Math.round(lim((a.rel[b.id] ?? 0) + d, -100, 100))
  b.rel[a.id] = Math.round(lim((b.rel[a.id] ?? 0) + d, -100, 100))
}
/** Compartir país y público roza; no pisarse, acerca. */
function relacionarse(c: Ctx): void {
  const vivas = c.m.orgs.filter((o) => o.activa)
  for (let i = 0; i < 5; i++) {
    const [a, b] = mezclar(c.m, vivas)
    if (!a || !b) return
    const roce = a.mercados.filter((x) => b.mercados.includes(x)).length
    const parecidas = Math.abs(a.prest - b.prest) < 12
    mover(a, b, Math.round(campana(c.m) * 2.5 - (roce && parecidas ? 2 : -1) - ((a.rel[b.id] ?? 0) / 40)))
    if ((a.rel[b.id] ?? 0) <= -60 && prob(c.m, 0.25)) noticia(c, 'polemica', 1, `${a.nombre} y ${b.nombre} se enfrentan por fechas y participantes.`, { o: a.id })
  }
}

/* ---------- cada año ---------- */
export function anioOrganizaciones(c: Ctx): void {
  // lo que lleva años sin celebrarse se da por muerto
  for (const k of c.m.comps) if (k.activa && k.org !== YO && !k.enlace && c.anio - Math.max(k.fundada, k.hist.at(-1)?.a ?? 0) >= 3) cerrarComp(c, k, 'varios años sin poder celebrarse')
  for (const o of c.m.orgs) {
    if (!o.activa) continue
    const suyas = compsDe(c, o.id)
    for (const k of suyas) ajustarGasto(o, k, suyas.length)
    o.balances.push([c.anio, Math.round(o.caja)])
    if (o.balances.length > 40) o.balances.shift()
    const mejor = [...suyas].sort((a, b) => b.prest - a.prest)
    const meta = mejor.length ? mejor[0]!.prest * 0.75 + (mejor.reduce((a, k) => a + k.prest, 0) / mejor.length) * 0.25 : o.prest - 1 + (o.talento.length - 3) * 0.6
    o.prest = r1(lim(o.prest + (meta - o.prest) * 0.3, 3, 99))
    if (mejor.length) o.pop = r1(lim(o.pop + (mejor[0]!.pop - o.pop) * 0.35))
    o.fiab = lim(o.fiab + (62 + o.staff.ges * 0.15 - o.fiab) * 0.12)
    for (const a of ['ges', 'mkt', 'dep'] as const) o.staff[a] = lim(o.staff[a] + campana(c.m) * 2.5 - 0.6, 20, 95)
    if (prob(c.m, 0.06)) cambiarEstrategia(c, o)
    o.talento = o.talento.filter((id) => { const r = c.m.carreras[id]?.rep_org; return r?.org === o.id && r.hasta > c.anio && !c.m.carreras[id]!.retiro })
  }
  caducarExclusivas(c)
}
/** Si un evento se come el dinero de todo el año, el siguiente sale más barato. */
function ajustarGasto(o: Organizacion, k: Competencia, cuantas: number): void {
  const aguanta = (ingresoMensual(o) * 12) / cuantas
  if ((k.hist.at(-1)?.saldo ?? 0) >= -aguanta * 0.7) return
  k.bolsa = Math.round((k.bolsa * 0.78) / 100) * 100
  k.prod = lim(k.prod - 2, 12)
}
function cambiarEstrategia(c: Ctx, o: Organizacion): void {
  const nueva = elegir(c.m, (Object.keys(GUSTOS) as Estrategia[]).filter((x) => x !== o.estr))
  o.estr = nueva
  o.hitos.push({ a: c.anio, txt: 'Cambia de dirección y de estrategia' })
  noticia(c, 'negocio', o.prest > 60 ? 2 : 1, `Nueva dirección en ${o.nombre}: cambia de estrategia.`, { o: o.id })
}
function caducarExclusivas(c: Ctx): void {
  for (const f of c.gente) {
    if (f.exclusivo && f.exclusivo.hasta <= c.anio) f.exclusivo = undefined
    const k = c.m.carreras[f.id]
    if (k?.rep_org && k.rep_org.hasta <= c.anio) k.rep_org = undefined
  }
}
/** Nacen organizaciones nuevas donde hay público y poca oferta. A veces las monta alguien que acaba de retirarse. */
export function fundarOrganizaciones(c: Ctx, fundadores: readonly Persona[] = []): void {
  const vivas = c.m.orgs.filter((o) => o.activa).length
  const cuantas = vivas >= P.orgs.max ? 0 : vivas < P.orgs.min ? 2 : prob(c.m, 0.55) ? 1 : 0
  for (let i = 0; i < cuantas; i++) fundar(c, fundadores[i])
}
function fundar(c: Ctx, f?: Persona): void {
  const M = f ? mercado(c, f.country) : conPeso(c.m, c.m.mercados, (x) => x.interes * Math.sqrt(x.pob) * (1 - x.saturacion / 140))
  const usados = new Set(c.m.orgs.map((o) => o.nombre))
  const pieza = elegir(c.m, PIEZAS_ORG)
  const nombre = [pieza, `${pieza} ${M.pais}`, `${pieza} ${c.anio}`].find((n) => !usados.has(n)) ?? `Colectivo ${c.anio}`
  const agencia = !f && prob(c.m, 0.2)
  const estr = elegir(c.m, agencia ? (['cantera', 'rentabilidad', 'expansion'] as const) : (['cantera', 'raices', 'espectaculo', 'expansion', 'prestigio'] as const))
  const fama = f ? f.fama * 0.25 : 0
  const prest = r1(entre(c.m, 14, 28) + fama)
  const o: Organizacion = {
    id: c.nuevoId('o'), nombre, siglas: siglasDe(nombre), color: elegir(c.m, COLORES), pais: M.pais, tipo: agencia ? 'agencia' : estr === 'raices' ? 'colectivo' : 'promotora', estr, caja: Math.round(entre(c.m, 40000, 180000) + fama * 1500), prest, pop: r1(prest * entre(c.m, 0.8, 1.2)),
    fiab: entero(c.m, 48, 72), fundada: c.anio, staff: { ges: entero(c.m, 38, 72), mkt: entero(c.m, 35, 72), dep: entero(c.m, 38, 75) }, rel: {}, talento: [], objetivo: 'Hacerse un nombre', fuerte: f ? `La cara visible es ${f.name}` : 'Ideas nuevas y ganas', debil: 'Nadie la conoce todavía', activa: true, rojos: 0,
    hitos: [{ a: c.anio, txt: f ? `Fundada por ${f.name}` : `Nace en ${M.pais}` }], mercados: [M.pais], balances: [], fundador: f?.id,
  }
  c.m.orgs.push(o)
  noticia(c, 'negocio', f ? 3 : 2, f ? `${f.name} funda ${nombre}, una organización propia en ${M.pais}.` : `Nace ${nombre} (${M.pais}), ${agencia ? 'una agencia de talento' : 'una organización nueva'}.`, { o: o.id, f: f?.id })
  if (agencia) return
  const ident = elegir(c.m, IDENT_DE[estr])
  const lugar = elegir(c.m, ciudadesDe(M.pais).length ? ciudadesDe(M.pais) : CIUDADES)
  const compNombre = libre(c, [`${elegir(c.m, PIEZAS_COMP)} ${pieza}`, `${pieza} ${lugar.nombre}`, `${nombre} Batalla`]) ?? `${nombre} ${c.anio}`
  nuevaCompetencia(c, { nombre: compNombre, siglas: siglasDe(compNombre), color: o.color, org: o.id, pais: M.pais, ciudad: lugar.nombre, ident, formato: ident === 'espectaculo' ? 'cartelera' : 'eliminacion', plazas: ident === 'espectaculo' ? 10 : 16, bolsa: Math.round(entre(c.m, 10, 45)) * 100, mes: entero(c.m, 3, 11) },
    { prest: r1(prest * 0.9), pop: r1(prest * 0.8), cred: entero(c.m, 48, 70), prod: entero(c.m, 22, 48) })
}
export const antiguedad = (c: Ctx, o: Organizacion): number => Math.max(0, Math.floor(hoy(c) / 366) - o.fundada)
export const esMia = (k: Competencia): boolean => k.org === YO
export { org }
