import { elegir, entero, entre, lim, media, mezclar, prob } from './azar'
import { cerrarEdicion } from './cierre'
import { cuentas, planAutomatico } from './cuentas'
import { ciudad, CIUDADES, mercadoDe } from './datos/ciudades'
import { cartelera, eliminacion, equipos, jornadaLiga } from './formatos'
import { conPermiso, convocar, convocarEquipos } from './invitaciones'
import { conTrato, diaDelMes, esFms, mesDe, nombreDe, noticia, org, pesoTier, YO } from './nucleo'
import { esperaPermiso, pedirPermisos } from './permisos'
import { demanda, notarEvento } from './publico'
import type { Competencia, Ctx, Edicion } from './tipos'

/* ---------- calendario ---------- */
const finde = (anio: number, dia: number): boolean => [0, 5, 6].includes(new Date(Date.UTC(anio, 0, 1 + dia)).getUTCDay())
/** Busca un buen día cerca de una fecha: fin de semana, sin pisar tus FMS ni un evento más grande. */
export function buscarDia(c: Ctx, cerca: number, k?: Competencia): number {
  const otros = new Map<number, number>()
  for (const x of c.m.comps) if (x !== k && x.ed && !x.ed.fin && x.ed.a === c.anio) for (const d of x.ed.dias) otros.set(d, (otros.get(d) ?? 0) + x.prest)
  // con un pacto firmado no programan encima de lo tuyo
  if (k && conTrato(c.m, k.org, 'exclusiva')) for (const x of c.m.comps) if (x.org === YO && x.ed && !x.ed.fin) for (const d of x.ed.dias) otros.set(d, 200)
  let mejor = cerca, nota = -Infinity
  for (let d = Math.max(c.dia + 8, cerca - 16); d <= Math.min(361, cerca + 16); d++) {
    const pegado = (otros.get(d - 1) ?? 0) + (otros.get(d + 1) ?? 0)
    const choque = (c.ocupados.has(d) ? 90 : 0) + (c.ocupados.has(d - 1) || c.ocupados.has(d + 1) ? 12 : 0) + (otros.get(d) ?? 0) + pegado * 0.3
    const v = (finde(c.anio, d) ? 26 : 0) - choque - Math.abs(d - cerca) * 0.7
    if (v > nota) { nota = v; mejor = d }
  }
  return mejor
}
export const nuevaEdicion = (c: Ctx, dias: number[], lugar: string): Edicion => ({ a: c.anio, dias, i: 0, ciudad: lugar, aforo: 0, parts: [], nego: [], bats: [], jueces: [], asist: 0, ing: 0, gas: 0, nota: 0, fin: false, convocada: false })

/** Pone fecha a la edición de este año. Devuelve si ha cabido en el calendario. */
export function programar(c: Ctx, k: Competencia, dia?: number): boolean {
  const primero = dia ?? buscarDia(c, Math.max(c.dia + 35, diaDelMes(k.mes, entero(c.m, 8, 24))), k)
  const salto = Math.min(28, Math.floor((360 - primero) / k.fechas))
  const dias = k.formato === 'liga' ? Array.from({ length: k.fechas }, (_, i) => primero + i * salto) : [primero]
  if (primero > 361 || (k.formato === 'liga' && salto < 5)) return false
  k.ed = nuevaEdicion(c, dias, sedeRotativa(c, k))
  return true
}
/** Los internacionales cambian de país de vez en cuando; el resto se queda en casa. */
function sedeRotativa(c: Ctx, k: Competencia): string {
  if (k.pais || !prob(c.m, 0.45)) return k.ciudad
  const opciones = CIUDADES.filter((x) => (!k.paises || k.paises.includes(x.pais)) && x.sedes.at(-1)![1] >= 2000)
  return opciones.length ? elegir(c.m, opciones).nombre : k.ciudad
}
export function planificarAnio(c: Ctx): void {
  for (const k of c.m.comps) {
    k.ed = undefined
    const delMotor = !!k.enlace && c.enlazadas.has(k.enlace)
    if (k.activa && !delMotor && !esFms(k)) programar(c, k)
  }
}

/* ---------- convocatoria ---------- */
export function plazasReales(k: Competencia, hay: number): number {
  if (k.formato === 'eliminacion') return hay >= k.plazas ? k.plazas : hay >= 8 ? 8 : 0
  if (k.formato === 'liga') return hay >= k.plazas ? k.plazas : 0
  const pares = hay - (hay % 2)
  return pares >= 4 ? Math.min(k.plazas, pares) : 0
}
export function elegirJueces(c: Ctx, k: Competencia, n = 5): string[] {
  const grande = k.prest > 60
  return c.m.jueces
    .map((j) => ({ id: j.id, v: j.rep * (grande ? 1 : 0.4) - j.costo / (grande ? 400 : 60) + j.cons * 0.3 - j.pol * 4 + (k.pais && j.pais === k.pais ? 14 : 0) + entre(c.m, 0, 30) }))
    .sort((a, b) => b.v - a.v).slice(0, n).map((x) => x.id)
}
export function abrirConvocatoria(c: Ctx, k: Competencia): void {
  const ed = k.ed!
  ed.convocada = true
  const anterior = k.hist.at(-1)?.camp
  const fijos = [...new Set([...(anterior ? [anterior] : []), ...(ed.permiso ?? [])])]
  const r = k.formato === 'equipos' ? convocarEquipos(c, k, k.plazas / 3) : convocar(c, k, k.plazas, fijos)
  const n = k.formato === 'equipos' ? r.dentro.length : plazasReales(k, r.dentro.length)
  ed.nego = r.no.slice(0, 12)
  if (!n) return cancelar(c, k, 'no consigue cartel suficiente')
  ed.parts = r.dentro.slice(0, n)
  const caja = org(c.m, k.org)?.caja ?? 0
  const definitivo = (ed.plan ??= planAutomatico(c, k, ed.parts, ed.ciudad, mesDe(ed.dias[0]!), caja))
  if (!definitivo.jueces.length) definitivo.jueces = elegirJueces(c, k)
  ed.jueces = definitivo.jueces
  ed.ciudad = definitivo.ciudad
  ed.aforo = definitivo.aforo
  const costo = cuentas(c, k, definitivo, 0, ed.parts, ed.dias.length).sale
  if (caja < costo * 0.25) return cancelar(c, k, 'no hay dinero para montarla')
  anunciarCartel(c, k, ed)
}
function anunciarCartel(c: Ctx, k: Competencia, ed: Edicion): void {
  if (pesoTier(k.tier) < 3) return
  const figura = [...ed.parts].sort((a, b) => (c.persona(b)?.fama ?? 0) - (c.persona(a)?.fama ?? 0))[0]
  const no = ed.nego.length ? ` ${nombreDe(c, ed.nego[0])} ha dicho que no.` : ''
  noticia(c, 'competencia', k.tier === 'GOD' ? 2 : 1, `${k.nombre} anuncia cartel en ${ed.ciudad} con ${nombreDe(c, figura)} a la cabeza.${no}`, { c: k.id, f: figura })
}
export function cancelar(c: Ctx, k: Competencia, por: string): void {
  const ed = k.ed!
  ed.fin = true
  ed.cancelada = por
  k.cred = lim(k.cred - 6); k.pop = lim(k.pop - 4); k.prest = lim(k.prest - 2.5)
  k.causas = [`Edición de ${c.anio} cancelada: ${por}`]
  const multa = 1500 + k.prest * 60
  const o = org(c.m, k.org)
  if (o) { o.fiab = lim(o.fiab - 5); o.caja -= multa }
  noticia(c, 'crisis', pesoTier(k.tier) >= 3 ? 2 : 1, `${k.nombre} cancela su edición de ${c.anio}: ${por}.`, { c: k.id })
}

/* ---------- el día del evento ---------- */
export function diaCompetencias(c: Ctx): void {
  for (const k of c.m.comps) {
    const { ed } = k
    if (!ed || ed.fin || ed.a !== c.anio || esFms(k)) continue
    const primero = ed.dias[0]!
    if (!ed.convocada) {
      if (c.dia >= primero - 60 && !ed.pedido) pedirPermisos(c, k, ed)
      if (c.dia < primero - 30 || esperaPermiso(c, k)) continue
      if (c.ocupados.has(primero) && k.formato !== 'liga') ed.dias = [buscarDia(c, primero, k)]
      abrirConvocatoria(c, k)
      continue
    }
    while (ed.i < ed.dias.length && ed.dias[ed.i]! <= c.dia && !ed.fin) jugarFecha(c, k, ed)
  }
}
function jugarFecha(c: Ctx, k: Competencia, ed: Edicion): void {
  sustituir(c, k, ed)
  if (ed.fin) return
  const plan = ed.plan!
  const marketing = plan.marketing / (ed.dias.length > 1 ? ed.dias.length * 0.5 : 1)
  const d = demanda(c, { comp: k, ciudad: ed.ciudad, mes: mesDe(c.dia), parts: ed.parts, entrada: plan.entrada, marketing, produccion: plan.produccion })
  const asist = Math.round(Math.min(plan.aforo, d.personas * entre(c.m, 0.84, 1.16)))
  ed.demanda = Math.round(d.personas)
  const desde = ed.bats.length
  if (k.formato === 'eliminacion') eliminacion(c, k, ed)
  else if (k.formato === 'equipos') equipos(c, k, ed)
  else if (k.formato === 'cartelera') cartelera(c, k, ed)
  else jornadaLiga(c, k, ed, ed.i)
  ed.asist += asist
  ed.i++
  notarEvento(c, ciudad(ed.ciudad).pais, asist, media(ed.bats.slice(desde).map((b) => (b.pa + b.pb) / 2)))
  if (ed.i >= ed.dias.length) cerrarEdicion(c, k, ed)
}

/** Bajas de última hora: entra alguien disponible en su lugar. */
function sustituir(c: Ctx, k: Competencia, ed: Edicion): void {
  const fuera = ed.parts.filter((id) => { const q = c.m.carreras[id]; return !c.persona(id) || !q || !!q.retiro || (!!q.baja && !ed.tabla) })
  if (!fuera.length) return
  if (k.formato === 'equipos') return cancelar(c, k, 'demasiadas bajas en los equipos')
  const nuevos = convocar(c, k, k.plazas + 8).dentro.filter((id) => !ed.parts.includes(id)).slice(0, fuera.length)
  if (nuevos.length < fuera.length) return cancelar(c, k, 'se queda sin participantes por las bajas')
  fuera.forEach((id, i) => {
    const entra = nuevos[i]!
    ed.parts[ed.parts.indexOf(id)] = entra
    if (ed.tabla) { ed.tabla[entra] = ed.tabla[id]!; delete ed.tabla[id] }
    if (pesoTier(k.tier) >= 4) noticia(c, 'competencia', 1, `${nombreDe(c, id)} se cae de ${k.nombre}. Entra ${nombreDe(c, entra)}.`, { c: k.id, f: entra })
  })
}

/** Circuitos de cada país: la base de la pirámide, donde compiten quienes no llegan a los carteles. */
export function circuitos(c: Ctx): void {
  for (const M of c.m.mercados) {
    const libres = c.gente.filter((f) => { const q = c.m.carreras[f.id]; return q && !q.retiro && !q.baja && mercadoDe(f.country) === M.pais && q.t.ev < 2 + c.dia / 70 && f.fama < 80 && conPermiso(c, f.id) })
    if (libres.length < 4) continue
    const n = libres.length >= 16 ? 16 : libres.length >= 8 ? 8 : 4
    const k: Competencia = { ...MOLDE, pop: 10 + M.interes * 0.15, pais: M.pais }
    const ed = nuevaEdicion(c, [c.dia], M.pais)
    ed.parts = mezclar(c.m, libres).slice(0, n).map((f) => f.id)
    eliminacion(c, k, ed)
    for (const id of ed.parts) c.m.carreras[id]!.t.ev++
    const q = ed.camp ? c.m.carreras[ed.camp] : undefined
    if (q) { q.pts += 35; q.rep = lim(q.rep + 1.2) }
  }
}
const MOLDE: Competencia = { id: 'circuito', nombre: 'Circuito nacional', siglas: 'CN', color: '#666666', org: '', pais: null, ciudad: '', ident: 'underground', formato: 'eliminacion', plazas: 16, fundada: 0, prest: 20, pop: 12, cred: 60, prod: 15, nivel: 0, tier: 'C', bolsa: 0, mes: 1, fechas: 1, activa: true, audiencia: { jovenes: 60, clasicos: 60, casuales: 20 }, causas: [], hist: [] }

export const proximas = (c: Ctx, n = 8): { k: Competencia; dia: number }[] =>
  c.m.comps.flatMap((k) => (k.ed && !k.ed.fin && k.ed.a === c.anio ? [{ k, dia: k.ed.dias[k.ed.i] ?? 999 }] : [])).filter((x) => x.dia >= c.dia).sort((a, b) => a.dia - b.dia).slice(0, n)
