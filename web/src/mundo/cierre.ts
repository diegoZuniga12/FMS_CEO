import { elegir, lim, media, prob, r1 } from './azar'
import { cuentas, tierDe, type Cuentas } from './cuentas'
import { ciudad, mercadoDe } from './datos/ciudades'
import { eco, resumenFinal } from './formatos'
import { reaccionar } from './medios'
import { coma, dinero, esElite, hito, mesDe, nombreDe, nombreOrg, noticia, org, pesoTier, YO } from './nucleo'
import { LEGADO_TITULO, P, PUNTOS_TITULO } from './parametros'
import { crecerPorTitulo } from './progreso'
import { demanda } from './publico'
import { moverFama, moverHype, premiar, registrar } from './registro'
import type { Combate, Competencia, Ctx, Edicion, PlanEdicion, Tier } from './tipos'

/** Qué pasa cuando termina una edición, y cómo cambia el prestigio de una competencia con los años. */
export function notaEvento(ed: Edicion, produccion: number): number {
  const batallas = media(ed.bats.map((b) => (b.pa + b.pb) / 2))
  const lleno = ed.aforo ? Math.min(1, ed.asist / (ed.aforo * Math.max(1, ed.dias.length))) : 0.6
  const polemicas = ed.bats.filter((b) => b.polemica).length / Math.max(1, ed.bats.length)
  return r1(lim(batallas * 0.72 + produccion / 48 + lleno * 1.15 - polemicas * 2.2 + (ed.bats.some((b) => b.historica) ? 0.6 : 0), 0, 10))
}
export function cerrarEdicion(c: Ctx, k: Competencia, ed: Edicion): void {
  const plan = ed.plan!
  ed.fin = true
  const x = cuentas(c, k, plan, ed.asist, ed.parts, ed.dias.length)
  const fallo = accidente(c, k, plan)
  if (fallo) { x.out.eventos = (x.out.eventos ?? 0) + fallo.costo; x.sale += fallo.costo }
  ed.ing = x.entra; ed.gas = x.sale
  ed.nota = r1(lim(notaEvento(ed, plan.produccion) - (fallo?.nota ?? 0), 0, 10))
  liquidar(c, k, x)
  repartirPremios(c, k, ed, plan.bolsa)
  rematar(c, k, ed)
}
/** Con mala producción las cosas fallan más. */
function accidente(c: Ctx, k: Competencia, plan: PlanEdicion): { costo: number; nota: number } | null {
  if (!prob(c.m, lim(0.13 - plan.produccion / 900, 0.02, 0.13))) return null
  const que = elegir(c.m, ['fallos de sonido durante media noche', 'un retraso de dos horas', 'problemas con la emisión en directo', 'un corte de luz a mitad del evento'])
  noticia(c, 'crisis', 1, `${k.nombre} sufre ${que}.`, { c: k.id })
  return { costo: Math.round(500 + plan.aforo * 0.8), nota: 0.8 }
}
function liquidar(c: Ctx, k: Competencia, x: Cuentas): void {
  const o = org(c.m, k.org)
  if (o) o.caja += x.entra - x.sale
}
function repartirPremios(c: Ctx, k: Competencia, ed: Edicion, bolsa: number): void {
  if (k.formato === 'equipos') { for (const id of campeones(c, ed)) premiar(c, id, (bolsa * 0.7) / 3); return }
  if (k.formato === 'cartelera') { for (const b of ed.bats) premiar(c, b.w, bolsa / Math.max(1, ed.bats.length)); return }
  if (ed.camp) premiar(c, ed.camp, bolsa * 0.6)
  if (ed.sub) premiar(c, ed.sub, bolsa * 0.24)
}
const campeones = (c: Ctx, ed: Edicion): string[] => (ed.equipo ? ed.parts.filter((id) => c.persona(id)?.country === ed.equipo) : ed.camp ? [ed.camp] : [])

/** Lo que deja una edición en el historial, en las carreras y en las noticias. Sirve también para las que juega el motor de siempre. */
export function rematar(c: Ctx, k: Competencia, ed: Edicion): void {
  for (const id of ed.parts) { const q = c.m.carreras[id]; if (q) q.t.ev++ }
  k.hist.push({ a: ed.a, camp: ed.camp, sub: ed.sub, eq: ed.equipo, prest: Math.round(k.prest), pop: Math.round(k.pop), asist: ed.asist, saldo: Math.round(ed.ing - ed.gas), nota: ed.nota, ciudad: ed.ciudad, tier: k.tier })
  coronar(c, k, ed)
  // el público compara: gustar más que los demás es lo que hace crecer, y lo nuevo llama la atención unos años
  const gusto = (ed.nota - notaHabitual(c, k.tier)) * 1.5 + 0.4 + (k.hist.length <= 5 && k.pop < 45 ? 1.6 : 0)
  k.pop = lim(k.pop + (gusto > 0 ? gusto * (1.15 - k.pop / 100) : gusto))
  const limpieza = lim(74 + (ed.nota - 6.5) * 6, 40, 92)
  k.cred = lim(k.cred + (limpieza - k.cred) * 0.08 - (ed.bats.some((b) => b.polemica) ? 1.4 : 0))
  for (const b of ed.bats) momento(c, k, b)
  recordsEvento(c, k, ed)
  reaccionar(c, k, ed)
  valorarJueces(c, ed)
}
/** Nota que el público espera: pesa más la de su misma categoría que la del conjunto. A un torneo de barrio no se le pide una final mundial. */
export function notaHabitual(c: Ctx, tier: Tier): number {
  const ultimas = c.m.comps.filter((k) => k.activa && k.hist.length)
  const nota = (l: readonly Competencia[], si: number): number => (l.length > 2 ? media(l.map((k) => k.hist.at(-1)!.nota)) : si)
  const todas = nota(ultimas, 6.6)
  return todas * 0.4 + nota(ultimas.filter((k) => k.tier === tier), todas) * 0.6
}
function valorarJueces(c: Ctx, ed: Edicion): void {
  const pol = ed.bats.filter((b) => b.polemica).length
  for (const id of new Set(ed.jueces)) {
    const j = c.m.jueces.find((x) => x.id === id)
    if (!j) continue
    j.exp = lim(j.exp + 1)
    j.pol = lim(j.pol * 0.97 + pol * 0.5, 0, 20)
    j.rep = lim(j.rep + (pol ? -0.8 * pol : 0.35))
  }
}
function coronar(c: Ctx, k: Competencia, ed: Edicion): void {
  const parte = k.formato === 'cartelera' ? 0.15 : k.formato === 'equipos' ? 0.4 : 1
  const peso = LEGADO_TITULO[k.tier] * parte * (esElite(k) ? P.fms.pesoTitulo : 1), puntos = PUNTOS_TITULO[k.tier] * parte
  const externa = !!k.enlace && c.enlazadas.has(k.enlace)
  for (const id of campeones(c, ed)) {
    const q = c.m.carreras[id], f = c.persona(id)
    if (!q || !f) continue
    q.pts += Math.round(puntos)
    q.mot = lim(q.mot + 5); q.conf = lim(q.conf + 6); q.rep = lim(q.rep + pesoTier(k.tier) * 0.9)
    if (k.formato !== 'cartelera') { q.t.ti++; crecerPorTitulo(c, f, q, k.tier, parte); hito(c, q, 'titulo', ed.equipo ? `Gana ${k.nombre} con ${ed.equipo}` : `Gana ${k.nombre}`, { c: k.id, peso: r1(peso) }) }
    if (!externa || k.enlace === 'fms_ws') { moverFama(c, f, eco(k) * pesoTier(k.tier) * 0.7 * (1 - f.fama / 130)); moverHype(f, eco(k) * 5) }
  }
  const q = ed.sub && !ed.equipo ? c.m.carreras[ed.sub] : undefined
  if (q) { q.pts += Math.round(puntos * 0.45); if (pesoTier(k.tier) >= 3) hito(c, q, 'final', `Final de ${k.nombre}`, { c: k.id, peso: r1(peso * 0.25) }) }
  anunciarCampeon(c, k, ed)
}
function anunciarCampeon(c: Ctx, k: Competencia, ed: Edicion): void {
  if (!ed.camp) return
  const imp = pesoTier(k.tier) >= 4 || k.org === YO ? 3 : k.tier === 'A' ? 2 : 1
  if (k.formato === 'cartelera') {
    if (imp > 1) noticia(c, 'competencia', 1, `${k.nombre} reúne a ${ed.asist.toLocaleString('es-ES')} personas en ${ed.ciudad}. ${nombreDe(c, ed.camp)}, lo mejor de la noche.`, { c: k.id, f: ed.camp })
    return
  }
  const rival = ed.sub ? ` ante ${ed.equipo ? ed.sub : nombreDe(c, ed.sub)}` : ''
  noticia(c, 'competencia', imp, `${resumenFinal(c, ed)} gana ${k.nombre}${esElite(k) ? ', lo más alto del freestyle,' : ''} en ${ed.ciudad}${rival}.`, { c: k.id, f: ed.camp })
}
function momento(c: Ctx, k: Competencia, b: Combate): void {
  const pierde = b.w === b.a ? b.b : b.a
  const gana = nombreDe(c, b.w), cae = nombreDe(c, pierde)
  const grande = pesoTier(k.tier) >= 3
  if (b.historica) {
    noticia(c, 'record', grande ? 3 : 2, `Batalla para la historia en ${k.nombre}: ${gana} gana a ${cae} (${coma(Math.max(b.pa, b.pb))} contra ${coma(Math.min(b.pa, b.pb))}).`, { c: k.id, f: b.w })
    for (const id of [b.a, b.b]) { const q = c.m.carreras[id]; if (q) hito(c, q, 'sorpresa', `Batalla histórica en ${k.nombre}`, { c: k.id, peso: pesoTier(k.tier) * 0.5 }) }
  }
  if (b.sorpresa && grande) {
    const q = c.m.carreras[b.w]
    if (q) hito(c, q, 'sorpresa', `Tumba a ${cae} en ${k.nombre}`, { c: k.id })
    noticia(c, 'talento', (c.persona(pierde)?.fama ?? 0) > 88 ? 2 : 1, `Sorpresa en ${k.nombre}: ${gana} elimina a ${cae}.`, { c: k.id, f: b.w })
  }
  if (b.polemica && (grande || k.org === YO)) noticia(c, 'polemica', b.r === 'Final' ? 2 : 1, `Polémica en ${k.nombre}: ${gana} gana a ${cae} con una votación muy discutida${b.votos ? ` (${b.votos})` : ''}.`, { c: k.id, f: pierde })
}
export function anotarRecord(c: Ctx, clave: string, txt: string, valor: number, de: { f?: string; c?: string } = {}): boolean {
  const r = c.m.records.find((x) => x.clave === clave)
  if (r && r.valor >= valor) return false
  if (!r) { c.m.records.push({ clave, txt, valor, a: c.anio, ...de }); return true }
  const reciente = r.a === c.anio
  Object.assign(r, { txt, valor, a: c.anio, f: de.f, c: de.c })
  // batirlo varias veces el mismo año no es noticia: al principio todo sería un récord
  if (!reciente) noticia(c, 'record', 2, `Nuevo récord: ${txt}.`, de)
  return true
}
function recordsEvento(c: Ctx, k: Competencia, ed: Edicion): void {
  const noche = Math.round(ed.asist / Math.max(1, ed.dias.length))
  if (noche > 1500) anotarRecord(c, 'asistencia', `mayor asistencia a un evento, ${noche.toLocaleString('es-ES')} personas en ${k.nombre}`, noche, { c: k.id })
  if (k.bolsa > 5000) anotarRecord(c, 'bolsa', `mayor bolsa de premios, ${dinero(k.bolsa)} en ${k.nombre}`, k.bolsa, { c: k.id })
}

/** Una competencia que ha jugado el motor de siempre: se cuenta como una edición más. */
export interface Externa { ciudad?: string; parts: string[]; bats: Combate[]; camp?: string; sub?: string; asist?: number; ing?: number; gas?: number; marketing?: number; dia: number }
export function registrarExterna(c: Ctx, k: Competencia, e: Externa): void {
  const lugar = e.ciudad ?? k.ciudad
  const entrada = P.publico.entrada[k.tier]
  const gente = demanda(c, { comp: k, ciudad: lugar, mes: mesDe(e.dia), parts: e.parts, entrada, marketing: e.marketing ?? 4000, produccion: k.prod }).personas
  const { sedes } = ciudad(lugar)
  const aforo = e.asist === 0 ? 0 : (sedes.find((s) => s[1] >= gente) ?? sedes.at(-1)!)[1]
  const asist = e.asist ?? Math.round(Math.min(aforo, gente))
  const ing = e.ing ?? Math.round(asist * entrada)
  const ed: Edicion = { a: c.anio, dias: [e.dia], i: 1, ciudad: lugar, aforo, parts: e.parts, nego: [], bats: e.bats, camp: e.camp, sub: e.sub, jueces: [], asist, ing, gas: e.gas ?? Math.round(ing * 0.8 + k.bolsa * 0.4), nota: 0, fin: true, convocada: true }
  for (const b of ed.bats) registrar(c, b, { tier: k.tier, eco: eco(k), externo: true, ronda: b.r === 'Final' ? 'final' : b.r === 'Semifinal' ? 'semi' : undefined })
  ed.nota = notaEvento(ed, k.prod)
  const o = k.org === YO ? undefined : org(c.m, k.org)
  if (o) o.caja += ed.ing - ed.gas
  k.ed = ed
  rematar(c, k, ed)
}

/* ---------- prestigio y categorías ---------- */
/** World Series e Internacional son la cima y no bajan de ahí; una liga nacional, por buena que sea, queda un escalón por debajo. */
const enSuSitio = (k: Competencia, v: number): number => (esElite(k) ? Math.max(v, P.fms.sueloElite) : k.propia ? Math.min(v, P.tiers.cortes.GOD - 1) : v)
/** Al cerrar el año cada competencia se acerca al prestigio que se ha ganado, y se apunta por qué. */
export function cerrarPrestigio(c: Ctx, k: Competencia): void {
  const W = P.prestigio
  const ed = k.ed?.fin && !k.ed.cancelada ? k.ed : undefined
  if (ed) { const n = media(ed.parts.map((id) => c.persona(id)?.nivel ?? 60)); k.nivel = r1(k.nivel ? (k.nivel + n) / 2 : n) }
  const paises = ed ? new Set(ed.parts.map((id) => mercadoDe(c.persona(id)?.country ?? ''))).size : 0
  const partes = [
    { v: W.nivel, x: lim((k.nivel - 56) * 2.9), bien: 'el nivel de sus participantes', mal: 'el bajo nivel deportivo' },
    { v: W.credibilidad, x: k.cred, bien: 'su credibilidad', mal: 'sus problemas de credibilidad' },
    { v: W.popularidad, x: k.pop, bien: 'su tirón popular', mal: 'lo poco que interesa al público' },
    { v: W.produccion, x: k.prod, bien: 'su producción', mal: 'una producción pobre' },
    { v: W.internacional, x: lim(paises * 13), bien: 'su alcance internacional', mal: 'no salir de su país' },
    { v: W.historia, x: 100 * (1 - Math.exp(-(c.anio - k.fundada) / 14)), bien: 'su historia', mal: 'su falta de historia' },
  ]
  const objetivo = partes.reduce((a, p) => a + p.v * p.x, 0) * 1.1 + (ed ? (ed.nota - notaHabitual(c, k.tier)) * 3 : -14)
  const antes = k.prest
  const dif = objetivo - antes
  k.prest = enSuSitio(k, r1(lim(antes + lim(dif * (dif > 0 ? W.sube : W.baja), -9, 8), 2, 99)))
  const orden = [...partes].sort((a, b) => (b.x - antes) * b.v - (a.x - antes) * a.v)
  k.causas = explicarPrestigio(k, k.prest - antes, ed, orden)
}
/**
 * El prestigio y la atención son relativos: si todas las grandes mejoran a la vez, ninguna destaca.
 * Cuando la cabeza del mundo se pasa de su sitio, se reparte la rebaja entre todas (más a quien más tiene).
 */
export function repartirAtencion(c: Ctx): void {
  const vivas = c.m.comps.filter((k) => k.activa && !esElite(k))
  for (const [que, hogar] of [['prest', P.prestigio.media], ['pop', P.prestigio.atencion]] as const) {
    const cabeza = media(vivas.map((k) => k[que]).sort((a, b) => b - a).slice(0, P.prestigio.cabeza))
    const sobra = cabeza - hogar
    if (sobra > 0) for (const k of vivas) k[que] = r1(lim(k[que] - sobra * (k[que] / cabeza) ** 1.15, 2, 99))
  }
  for (const k of vivas) revisarTier(c, k)
}
function explicarPrestigio(k: Competencia, cambio: number, ed: Edicion | undefined, orden: { bien: string; mal: string }[]): string[] {
  const l: string[] = []
  if (!ed) l.push(k.ed?.cancelada ? `No se celebró: ${k.ed.cancelada}` : 'No se celebró este año')
  if (cambio >= 0.5) l.push(`Sube ${coma(cambio)} por ${orden[0]!.bien}`, `También ayuda ${orden[1]!.bien}`)
  else if (cambio <= -0.5) l.push(`Baja ${coma(Math.abs(cambio))} por ${orden.at(-1)!.mal}`, `También pesa ${orden.at(-2)!.mal}`)
  else l.push('Se mantiene donde estaba')
  if (ed) l.push(`Última edición: nota ${coma(ed.nota)}`)
  return l
}
const ORDEN: readonly Tier[] = ['C', 'B', 'A', 'S', 'GOD']
export function revisarTier(c: Ctx, k: Competencia): void {
  const nuevo = tierDe(k.prest)
  if (nuevo === k.tier) return
  const sube = ORDEN.indexOf(nuevo) > ORDEN.indexOf(k.tier)
  // margen para no andar subiendo y bajando cada año
  const corte = P.tiers.cortes[(sube ? nuevo : k.tier) as Exclude<Tier, 'C'>] ?? 0
  if (Math.abs(k.prest - corte) < P.tiers.margen) return
  const viejo = k.tier
  k.tier = ORDEN[ORDEN.indexOf(viejo) + (sube ? 1 : -1)]!
  const por = k.causas.find((x) => /^(Sube|Baja|No se)/.test(x))?.toLowerCase() ?? 'su recorrido reciente'
  const txt = sube ? `${k.nombre} (${nombreOrg(c, k.org)}) asciende a la categoría ${k.tier}: ${por}.` : `${k.nombre} cae de la categoría ${viejo} a la ${k.tier}: ${por}.`
  noticia(c, sube ? 'competencia' : 'crisis', k.tier === 'GOD' || viejo === 'GOD' || k.org === YO ? 3 : 2, txt, { c: k.id })
}
