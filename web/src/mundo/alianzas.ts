import { campana, elegir, lim, prob } from './azar'
import { enfadar, proponer } from './contratos'
import { mercadoDe } from './datos/ciudades'
import { alcanza, pagar } from './finanzas'
import { informar } from './desarrollo'
import { choques, misFms } from './ligas'
import { activos, bien, conTrato, dinero, edad, fallo, hoy, masDias, noticia, org } from './nucleo'
import { capacidad } from './personal'
import type { Ctx, Organizacion, RelacionCia, Resultado, TipoAlianza } from './tipos'

/** Tratos con otras organizaciones. Se puede colaborar y competir a la vez: son dos cosas distintas. */
export const TRATOS: Record<TipoAlianza, { nombre: string; txt: string; min: number; costo: number }> = {
  participacion: { nombre: 'Intercambio de participantes', txt: 'Podrás fichar para tus FMS a la gente que tienen en exclusiva.', min: 15, costo: 2500 },
  promocion: { nombre: 'Promoción cruzada', txt: 'Os anunciáis mutuamente: más público en tus FMS y más marca en sus países.', min: 10, costo: 3000 },
  cantera: { nombre: 'Cantera compartida', txt: 'Cada mes te pasan un informe de alguien joven de sus países.', min: 25, costo: 4000 },
  medios: { nombre: 'Emisión conjunta', txt: 'Emiten tus FMS en su canal: cada mes sube su popularidad.', min: 30, costo: 6000 },
  produccion: { nombre: 'Producción compartida', txt: 'Comparten equipo técnico: tu departamento de Producción rinde más.', min: 35, costo: 7000 },
  gira: { nombre: 'Gira internacional', txt: 'Llevan tu marca a sus países y tus representados ganan nombre allí.', min: 40, costo: 9000 },
  conjunto: { nombre: 'Eventos conjuntos', txt: 'Ponen equipo y nombre en tus FMS: cada mes suben su producción y su credibilidad.', min: 50, costo: 8000 },
  exclusiva: { nombre: 'Pacto de no agresión', txt: 'No te quitan representados ni montan eventos encima de tus jornadas.', min: 20, costo: 2000 },
}
export type EstadoRelacion = 'desconocida' | 'contacto' | 'profesional' | 'confianza' | 'estrategica' | 'oficial' | 'competencia' | 'rival' | 'conflicto'
export const ESTADOS: Record<EstadoRelacion, string> = {
  desconocida: 'Sin contacto', contacto: 'Primer contacto', profesional: 'Relación profesional', confianza: 'Relación de confianza', estrategica: 'Socios estratégicos', oficial: 'Colaborador oficial', competencia: 'Competencia comercial', rival: 'Rivalidad directa', conflicto: 'En conflicto',
}
export const relacionCia = (c: Ctx, id: string): RelacionCia => (c.m.cia.rel[id] ??= { v: 0, conf: 20, contacto: false, tratos: [], hist: [] })
export function estadoRelacion(c: Ctx, id: string): EstadoRelacion {
  const r = relacionCia(c, id)
  if (r.v <= -55) return 'conflicto'
  if (r.v <= -28) return 'rival'
  if (r.v <= -10) return 'competencia'
  if (!r.contacto) return 'desconocida'
  if (r.v >= 72 && r.conf >= 65 && r.tratos.length >= 2) return 'oficial'
  if (r.v >= 52 && r.conf >= 52) return 'estrategica'
  return r.v >= 32 ? 'confianza' : r.v >= 14 ? 'profesional' : 'contacto'
}
export function mejorarRelacion(c: Ctx, id: string, d: number, txt: string, conf = d * 0.7): void {
  if (d < 0) { enfadar(c, id, -d, txt); return }
  const r = relacionCia(c, id)
  r.v = lim(r.v + d, -100, 100); r.conf = lim(r.conf + conf)
  r.hist.push({ abs: hoy(c), txt, d: Math.round(d) })
  if (r.hist.length > 30) r.hist.shift()
}
const COSTO_REUNION = 600
/** Una reunión: abre la puerta la primera vez y cuida la relación después. Una al mes como mucho. */
export function reunirse(c: Ctx, id: string): Resultado {
  const o = org(c.m, id)
  if (!o?.activa) return fallo('Esa organización ya no existe.')
  const r = relacionCia(c, id)
  if ((r.ult ?? 0) > hoy(c) - 30) return fallo(`Ya os habéis visto hace poco. Espera ${30 - (hoy(c) - (r.ult ?? 0))} días.`)
  if (!alcanza(c, COSTO_REUNION)) return fallo('No hay dinero para el viaje.')
  pagar(c, 'viajes', COSTO_REUNION)
  r.ult = hoy(c)
  const habil = capacidad(c, 'negocio'), { perfil, prest } = c.m.cia
  const exito = lim(0.45 + habil / 200 + (perfil.fiab - 50) / 160 - (perfil.agr - 20) / 200 - Math.max(0, o.prest - prest - 25) / 120, 0.15, 0.95)
  if (!prob(c.m, exito)) { mejorarRelacion(c, id, 1, 'Reunión sin avances'); return fallo(`${o.nombre} te escucha, pero no hay avances.${o.prest - prest > 25 ? ' Tu compañía todavía se les queda pequeña.' : ''}`) }
  const primera = !r.contacto
  r.contacto = true
  mejorarRelacion(c, id, 5 + habil / 14, primera ? 'Primer contacto' : 'Buena reunión')
  return bien(primera ? `Primer contacto con ${o.nombre}. Ya puedes proponerles tratos.` : `Buena reunión con ${o.nombre}.`)
}
export interface LecturaTrato { saldo: number; razones: { txt: string; v: number }[]; imposible?: string }
export function leerTrato(c: Ctx, o: Organizacion, tipo: TipoAlianza): LecturaTrato {
  const r = relacionCia(c, o.id)
  const T = TRATOS[tipo]
  if (!r.contacto) return { saldo: -99, razones: [], imposible: 'Antes tenéis que conoceros: pide una reunión.' }
  if (r.tratos.some((t) => t.tipo === tipo)) return { saldo: -99, razones: [], imposible: 'Ese trato ya está en marcha.' }
  if (o.tipo === 'agencia' && (tipo === 'produccion' || tipo === 'medios' || tipo === 'conjunto')) return { saldo: -99, razones: [], imposible: 'Es una agencia: no organiza eventos.' }
  const { perfil, prest } = c.m.cia
  const pisan = choques(c, o)
  const razones = [
    { txt: r.v >= T.min ? 'Buena relación entre las dos' : 'Falta relación entre las dos', v: r.v - T.min }, { txt: r.conf >= 40 ? 'Confían en ti' : 'No confían en ti todavía', v: (r.conf - 40) * 0.25 }, { txt: prest >= o.prest ? 'Tu nombre les suma' : 'Tienes menos nombre que ellos', v: lim((prest - o.prest) * 0.3, -14, 10) },
    { txt: perfil.fiab >= 50 ? 'Fama de cumplir' : 'Fama de no cumplir', v: (perfil.fiab - 50) * 0.2 }, { txt: 'Fama de agresividad', v: -Math.max(0, perfil.agr - 30) * 0.25 },
    { txt: pisan ? 'Tus ligas compiten con las suyas' : 'No les pisas el terreno', v: pisan ? -4 * pisan : 2 }, { txt: 'Van mal de dinero y les viene bien', v: o.rojos > 0 ? 9 : 0 }, { txt: 'Encaja con su estrategia', v: encajaEstrategia(o, tipo) ? 7 : 0 },
  ].map((x) => ({ ...x, v: Math.round(x.v) })).filter((x) => x.v !== 0)
  return { saldo: razones.reduce((a, x) => a + x.v, 0), razones: razones.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) }
}
const encajaEstrategia = (o: Organizacion, t: TipoAlianza): boolean => ({ expansion: ['gira', 'promocion'], prestigio: ['participacion', 'medios'], rentabilidad: ['conjunto', 'produccion'], cantera: ['cantera', 'participacion'], raices: ['cantera', 'exclusiva'], espectaculo: ['medios', 'conjunto'] } as Record<Organizacion['estr'], TipoAlianza[]>)[o.estr].includes(t)

const topeTratos = (c: Ctx): number => 2 + Math.floor(capacidad(c, 'negocio') / 12)
export const cabeTrato = (c: Ctx): boolean => tratosVivos(c) < topeTratos(c)
export function proponerTrato(c: Ctx, id: string, tipo: TipoAlianza): Resultado {
  const o = org(c.m, id)
  if (!o?.activa) return fallo('Esa organización ya no existe.')
  const T = TRATOS[tipo], L = leerTrato(c, o, tipo)
  if (L.imposible) return fallo(L.imposible)
  if (!alcanza(c, T.costo)) return fallo(`Cuesta ${dinero(T.costo)} y no llegas.`)
  if (!cabeTrato(c)) return fallo(`Tu equipo de negocio no puede llevar más de ${topeTratos(c)} tratos a la vez.`)
  if (L.saldo + campana(c.m) * 5 < 0) {
    mejorarRelacion(c, id, -2, `Rechazan: ${T.nombre.toLowerCase()}`)
    return fallo(`${o.nombre} dice que no: ${L.razones.find((x) => x.v < 0)?.txt.toLowerCase() ?? 'ahora no es el momento'}.`)
  }
  return firmarTrato(c, o, tipo)
}
export const tratosVivos = (c: Ctx): number => Object.values(c.m.cia.rel).reduce((a, r) => a + r.tratos.length, 0)
export function firmarTrato(c: Ctx, o: Organizacion, tipo: TipoAlianza): Resultado {
  const T = TRATOS[tipo], r = relacionCia(c, o.id)
  if (r.tratos.some((t) => t.tipo === tipo)) return fallo('Ese trato ya está en marcha.')
  if (!alcanza(c, T.costo)) return fallo(`Cuesta ${dinero(T.costo)} y no llegas.`)
  pagar(c, 'expansion', T.costo)
  r.contacto = true
  r.tratos.push({ tipo, hasta: hoy(c) + 366 })
  revisarCesiones(c)
  mejorarRelacion(c, o.id, 6, `Trato: ${T.nombre.toLowerCase()}`)
  noticia(c, 'empresa', 2, `${c.empresa.name} y ${o.nombre} firman un acuerdo: ${T.nombre.toLowerCase()}.`, { o: o.id })
  return bien(`Trato cerrado con ${o.nombre}: ${T.nombre.toLowerCase()}, un año.`)
}
export function romperTrato(c: Ctx, id: string, tipo: TipoAlianza): Resultado {
  const r = relacionCia(c, id), o = org(c.m, id)
  if (!r.tratos.some((t) => t.tipo === tipo)) return fallo('Ese trato ya no existe.')
  r.tratos = r.tratos.filter((t) => t.tipo !== tipo)
  revisarCesiones(c)
  enfadar(c, id, 25, `Rompes: ${TRATOS[tipo].nombre.toLowerCase()}`)
  c.m.cia.perfil.fiab = lim(c.m.cia.perfil.fiab - 6)
  return bien(`Rompes el trato con ${o?.nombre ?? '—'}. Se lo toman mal y tu fama de cumplir baja.`)
}

/** Con el intercambio firmado, su gente en exclusiva puede fichar por tus FMS. */
function revisarCesiones(c: Ctx): void {
  for (const f of c.gente) if (f.exclusivo) f.exclusivo.cedido = conTrato(c.m, f.exclusivo.org, 'participacion') || undefined
}

/* ---------- cada mes ---------- */
export function mesAlianzas(c: Ctx): void {
  for (const o of c.m.orgs) {
    const r = relacionCia(c, o.id)
    if (!o.activa) { r.tratos = []; continue }
    for (const t of [...r.tratos]) {
      if (t.hasta <= hoy(c)) { r.tratos = r.tratos.filter((x) => x !== t); mejorarRelacion(c, o.id, 4, `Cumplido: ${TRATOS[t.tipo].nombre.toLowerCase()}`); c.m.cia.perfil.fiab = lim(c.m.cia.perfil.fiab + 1); continue }
      rendirTrato(c, o, t.tipo)
    }
    r.v = lim(r.v + (r.tratos.length ? 0.7 * r.tratos.length : r.v > 0 ? -0.5 : 0.4), -100, 100)
    if (r.tratos.length) r.conf = lim(r.conf + 0.6)
    roces(c, o)
  }
  revisarCesiones(c)
  if (prob(c.m, 0.05 + c.m.cia.prest / 700)) tratoOfrecido(c)
  if (c.m.cia.contratos.length && prob(c.m, 0.3)) invitacion(c)
}
function rendirTrato(c: Ctx, o: Organizacion, tipo: TipoAlianza): void {
  const { cia } = c.m
  const eco = 0.5 + o.pop / 100
  const ligas = misFms(c)
  if (tipo === 'promocion' || tipo === 'gira') for (const p of o.mercados) cia.marca[p] = Math.round((cia.marca[p] ?? 0) + (tipo === 'gira' ? 2600 : 1100) * eco)
  if (tipo === 'promocion') for (const k of ligas) k.pop = lim(k.pop + 0.25 * eco * (1 - k.pop / 110))
  if (tipo === 'medios') for (const k of ligas) k.pop = lim(k.pop + 0.5 * eco * (1 - k.pop / 110))
  if (tipo === 'conjunto') for (const k of ligas) { k.cred = lim(k.cred + 0.3); k.prod = lim(k.prod + 0.35 * (1 - k.prod / 110)) }
  if (tipo === 'gira') for (const x of cia.contratos) { const f = c.persona(x.f), k = c.m.carreras[x.f]; if (f && k) { k.exp = lim(k.exp + 0.5); f.hype = lim((f.hype ?? 40) + 0.8, 1, 99) } }
  if (tipo === 'cantera') { const x = activos(c).filter(({ f, k }) => o.mercados.includes(mercadoDe(f.country)) && edad(k, c.anio) <= 22 && k.pot > 74 && !cia.informes.some((i) => i.f === f.id) && !cia.contratos.some((y) => y.f === f.id)); if (x.length) informar(c, elegir(c.m, x).f.id, 'contacto') }
}
/** Si una liga tuya les disputa el público en su país, les molesta. */
function roces(c: Ctx, o: Organizacion): void {
  if (conTrato(c.m, o.id, 'exclusiva') || conTrato(c.m, o.id, 'conjunto')) return
  const n = choques(c, o)
  if (n && prob(c.m, 0.3)) { const r = relacionCia(c, o.id); r.v = lim(r.v - Math.min(3, n) * 1.2, -100, 100) }
}
function tratoOfrecido(c: Ctx): void {
  const lista = c.m.orgs.filter((o) => o.activa && relacionCia(c, o.id).v > -8 && Math.abs(o.prest - c.m.cia.prest) < 30)
  if (!lista.length) return
  const o = elegir(c.m, lista)
  const tipos = (Object.keys(TRATOS) as TipoAlianza[]).filter((t) => encajaEstrategia(o, t) && !conTrato(c.m, o.id, t) && !(o.tipo === 'agencia' && ['produccion', 'medios', 'conjunto'].includes(t)))
  if (!tipos.length || c.m.cia.bandeja.some((p) => p.tipo === 'alianza' && p.d.o === o.id)) return
  const t = elegir(c.m, tipos)
  proponer(c, { tipo: 'alianza', titulo: `${o.nombre} propone un trato`, txt: `${TRATOS[t].nombre}. ${TRATOS[t].txt} Te cuesta ${dinero(TRATOS[t].costo)} y dura un año.`, d: { o: o.id, trato: t } })
}
/** Quieren a uno de los tuyos en un evento fuera de programa. */
function invitacion(c: Ctx): void {
  const x = elegir(c.m, c.m.cia.contratos)
  const f = c.persona(x.f), k = c.m.carreras[x.f]
  if (!f || !k || k.baja || c.m.cia.bandeja.some((p) => p.tipo === 'invitacion' && p.d.f === x.f)) return
  const orgs = c.m.orgs.filter((o) => o.activa && o.tipo !== 'agencia' && relacionCia(c, o.id).v > -25)
  if (!orgs.length) return
  const o = elegir(c.m, orgs)
  const monto = Math.round((300 + (f.fama / 100) ** 3.6 * 9000 * (0.5 + o.prest / 130)) / 50) * 50
  proponer(c, { tipo: 'invitacion', titulo: `${o.nombre} invita a ${f.name}`, txt: `Una exhibición este mes por ${dinero(monto)}. Tu parte: ${dinero(monto * Math.max(0.1, x.parte))}. Gana rodaje, pero cansa (ahora tiene ${Math.round(k.fat)} de cansancio).`, d: { f: x.f, o: o.id, monto, k: x.id } }, 21)
}
export const vetar = (c: Ctx, id: string, dias: number): void => { c.m.cia.vetos[id] = masDias(c, dias) }
