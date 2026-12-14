import { STYLES } from '../juego/datos/estilos.js'
import { REAL_PRESET } from '../juego/datos/generador-freestylers.js'
import { INTL, LEAGUES, maxLeagues, WS } from '../juego/datos/constantes.js'
import { seasonEvents } from '../juego/simulacion/calendario.js'
import { venueName } from '../juego/simulacion/sedes.js'
import { fxVal } from '../juego/economia/patrocinadores.js'
import { STREAMERS } from '../juego/datos/streamers.js'
import { rbEventsList, rbOn } from '../juego/competiciones/red-bull.js'
import { SPONSOR_BRANDS } from '../juego/economia/patrocinadores.js'
import { conectarMundo } from '../juego/nucleo/ganchos.js'
import { cur, state, uid } from '../juego/nucleo/estado.js'
import { JUDGES } from '../juego/staff/jurados.js'
import { hash } from './azar'
import { carreraExistente, sincronizar } from './carreras'
import { abrirCompania } from './compania'
import { registrarExterna, rematar } from './cierre'
import { nuevaEdicion } from './competencias'
import { contar, deCuadro, type LigaMotor, type Partido, type TemporadaMotor } from './resultados'
import { competenciaFms, crearMundo } from './crear'
import { cambiarAnio, cerrarAnio, pasarDia, prepararAnio } from './motor'
import { notaEvento } from './cierre'
import { ponerAlDia } from './progreso'
import { conPermiso } from './invitaciones'
import { eco } from './formatos'
import { cerrarPretemporada, mesConsejo } from './consejo'
import { cuadrar } from './finanzas'
import { empujes, type Empujes } from './fms'
import { apoyo, cuentaDe, trasJornada } from './ligas'
import { comentarJornada, opinionDe } from './medios'
import { valorarJornada, type Cartel } from './cruces'
import { gastoFichajes, puente, tablaDe } from './puente'
import { demanda } from './publico'
import { registrar } from './registro'
import { mesDe } from './nucleo'
import { ciudad, ciudadEn, ciudadesDe } from './datos/ciudades'
import { P } from './parametros'
import type { Carrera, Combate, Competencia, Ctx, Edicion, Mundo, Persona } from './tipos'

/**
 * Puente con el motor de siempre. Aquí y en puente.ts (y en ningún otro sitio) el mundo mira el estado del juego:
 * recoge lo que pasa en FMS, Red Bull y under, hace avanzar el resto de la industria al mismo paso
 * y le dice a cada liga cuánto la mueve la compañía.
 */
interface EstadoMotor { company: Ctx['empresa'] | null; freestylers: Persona[]; retirados: Persona[]; seasons: TemporadaMotor[]; mundo: Mundo | null }
const motor = state as unknown as EstadoMotor
const temporada = (): TemporadaMotor => cur() as unknown as TemporadaMotor
const DEFS_FMS = [...LEAGUES, WS, INTL] as unknown as { key: string; name: string; short: string; badge: string; countries: string[] | null }[]

export const hayMundo = (): boolean => !!motor.mundo && !!motor.company && motor.seasons.length > 0

/* ---------- contexto ---------- */
function clavesMotor(s: TemporadaMotor): Set<string> {
  const l = new Set<string>(s.activeKeys)
  if (s.intlEnabled) l.add(INTL.key as string)
  if (rbOn(s)) for (const e of rbEventsList(s)) l.add(String(e.key))
  for (const e of s.under ?? []) if (e.key) l.add(e.key)
  return l
}
export function contexto(s: TemporadaMotor = temporada(), dia: number = s.day): Ctx {
  const m = motor.mundo
  if (!m || !motor.company) throw new Error('La partida no tiene mundo')
  const porId = new Map<string, Persona>()
  for (const f of motor.retirados) porId.set(f.id, f)
  for (const f of motor.freestylers) porId.set(f.id, f)
  const ligas = s.activeKeys.map((k) => s.leagues[k]).filter((L): L is LigaMotor => !!L)
  return {
    fms: puente(s), m, gente: motor.freestylers, retirados: motor.retirados, empresa: motor.company, anio: s.year, dia: Math.min(dia, 365),
    persona: (id) => porId.get(id) ?? buscarNuevo(porId, id), nuevoId: (p) => uid(p) as string,
    enMisLigas: (id) => ligas.find((L) => L.competitors.includes(id))?.key ?? null,
    ocupados: new Set([...seasonEvents(s), ...(rbOn(s) ? rbEventsList(s) : [])].map((e) => e.day as number)), enlazadas: clavesMotor(s), cupoLigas: maxLeagues(motor.company.stars) as number,
  }
}
/** Quien debuta a mitad de una regla todavía no está en el índice. */
function buscarNuevo(indice: Map<string, Persona>, id: string): Persona | undefined {
  const f = motor.freestylers.find((x) => x.id === id)
  if (f) indice.set(id, f)
  return f
}

/* ---------- crear y cargar ---------- */
export function iniciarMundo(): void {
  const s = temporada()
  motor.retirados ??= []
  motor.mundo = crearMundo({
    anio: s.year, semilla: Math.floor(hash(`${motor.company!.name}${s.year}${Date.now()}`) * 2 ** 31), gente: motor.freestylers,
    jueces: JUDGES as Parameters<typeof crearMundo>[0]['jueces'], marcas: (SPONSOR_BRANDS as string[][]).map(([name, cat, bg, fg]) => ({ name: name!, cat, bg: bg!, fg: fg! })),
  })
  asegurar()
  prepararAnio(contexto())
  abrirCompania(contexto())
}
/** Nivel y fama con los que empezó cada cual: en una partida ya jugada se buscan en la plantilla del juego. */
const PLANTILLA = new Map((Object.values(REAL_PRESET as unknown as Record<string, [string, number, number][]>)).flat().map(([nombre, nivel, fama]) => [nombre, [nivel, fama] as const]))
function inicioDe(f: Persona, k: Carrera): readonly [number, number] {
  const primero = k.anios[0]
  if (!primero) return [f.nivel, f.fama]
  return (!f.nuevo && !f.custom && PLANTILLA.get(f.name)) || [primero[1], primero[2]]
}
/** Gente que entra por fuera (editor, actualizaciones) también necesita su carrera, y tus FMS su ficha. */
function asegurar(): void {
  const m = motor.mundo!, s = temporada()
  for (const f of motor.freestylers) m.carreras[f.id] ??= carreraExistente(f, s.year)
  const nuevos = motor.freestylers.filter((f) => !m.carreras[f.id]!.ref)
  if (nuevos.length) { const c = contexto(s); for (const f of nuevos) { const k = m.carreras[f.id]!; ponerAlDia(c, f, k, inicioDe(f, k)) } }
  for (const clave of [...s.activeKeys, ...(s.intlEnabled ? [INTL.key as string] : [])]) {
    const d = DEFS_FMS.find((x) => x.key === clave)
    if (d && !m.comps.some((k) => k.enlace === clave)) m.comps.push(competenciaFms(clave, { name: d.name, short: d.short, color: d.badge, country: d.countries?.[0] }, s.year))
  }
}
function alCargar(): void {
  if (!motor.company || !motor.seasons.length) return
  if (!motor.mundo || motor.mundo.v !== P.version) iniciarMundo()
  else asegurar()
}

/* ---------- contar lo que ha jugado el motor ---------- */
const enlazada = (m: Mundo, clave: string): Competencia | undefined => m.comps.find((k) => k.enlace === clave && k.activa)
function recogerEventos(c: Ctx, s: TemporadaMotor, dia: number): void {
  const lista = [...(rbOn(s) ? [...s.rb.events, s.rb.inter] : []), ...(s.under ?? [])]
  for (const ev of lista) {
    const clave = `${s.year}_${ev.key ?? 'rb_int'}_${ev.n ?? ''}`
    if (!ev.played || c.m.vistos[clave]) continue
    c.m.vistos[clave] = 1
    const k = enlazada(c.m, ev.key ?? 'rb_int')
    const bats = ev.battles ? ev.battles.flatMap((x) => contar(c, x, 'Cruce')) : deCuadro(c, ev.bracket)
    if (!bats.length) continue
    const parts = [...new Set(bats.flatMap((b) => [b.a, b.b]))]
    if (k) { registrarExterna(c, k, { parts, bats, camp: ev.champion ?? mejorDe(bats), sub: ev.runnerUp, dia, ciudad: sedeDe(k, ev.sede) }); juntarMismoAnio(k) }
    else for (const b of bats) registrar(c, b, { tier: 'B', eco: 0.25, externo: true })
  }
  if (s.intl.played && !c.m.vistos[`${s.year}_intl`]) {
    c.m.vistos[`${s.year}_intl`] = 1
    const k = enlazada(c.m, INTL.key as string), bats = deCuadro(c, s.intl.bracket)
    if (k && bats.length) {
      const lugar = sedeDe(k, s.intl.sede)
      registrarExterna(c, k, { parts: s.intl.qualifiers, bats, camp: s.intl.champion ?? undefined, sub: s.intl.runnerUp ?? undefined, dia, ciudad: lugar, ing: s.intl.income, gas: cuentaDe(c, INTL.key as string).produccion, marketing: MARKETING_FMS * 2 + apoyo(c, k), asist: c.fms.pandemia ? 0 : undefined })
      trasJornada(c, k, { pais: ciudad(lugar).pais, asist: k.ed?.asist ?? 0, bats, hype: 60 })
    }
  }
}
/** Promoción que ya lleva cada jornada de serie, sin campañas. */
const MARKETING_FMS = 6000
const mejorDe = (bats: Combate[]): string => [...bats].sort((a, b) => Math.max(b.pa, b.pb) - Math.max(a.pa, a.pb))[0]!.w
/** El motor guarda la sede como país: se busca su ciudad principal. */
const sedeDe = (k: Competencia, pais?: string | null): string => (pais && ciudadesDe(pais)[0]?.nombre) || k.ciudad || ciudadesDe(k.pais ?? 'España')[0]!.nombre
/** Las que se celebran varias veces al año (Monster Fu) cuentan como una sola edición en el historial. */
function juntarMismoAnio(k: Competencia): void {
  const [antes, ultima] = k.hist.slice(-2)
  if (!antes || !ultima || antes.a !== ultima.a) return
  ultima.asist += antes.asist; ultima.saldo += antes.saldo
  ultima.nota = Math.round(((ultima.nota + antes.nota) / 2) * 10) / 10
  k.hist.splice(-2, 1)
}
/** El Internacional ya tiene fecha desde que arranca la temporada: se puede preparar y promocionar. */
function convocarIntl(c: Ctx, s: TemporadaMotor): void {
  const { date, played, sede } = s.intl, k = enlazada(c.m, INTL.key as string)
  if (!k || !s.intlEnabled || played || date == null || (k.ed?.a === c.anio && k.ed.dias[0] === date)) return
  k.ed = { ...nuevaEdicion(c, [date], sedeDe(k, sede)), convocada: true }
}
/** Las jornadas de tus FMS, una a una; la edición se cierra cuando acaba la liga. */
function recogerLigas(c: Ctx, s: TemporadaMotor): void {
  for (const clave of s.activeKeys) {
    const L = s.leagues[clave], k = c.m.comps.find((x) => x.enlace === clave)
    if (!L || !k) continue
    if (k.ed?.a !== c.anio) { k.ed = { ...nuevaEdicion(c, [...L.dates].sort((a, b) => a - b), sedeDe(k)), convocada: true }; k.activa = true }
    const ed = k.ed, visto = `${s.year}_${clave}`
    for (let j = c.m.vistos[visto] ?? 0; j < L.rounds.length; j++) {
      const ronda = (L.rounds[j] ?? []).filter((x) => !x.ep)
      if (!ronda.length || ronda.some((x) => !x.result && !x.postponed)) break
      c.m.vistos[visto] = j + 1
      jornadaFms(c, k, ed, ronda, j, L)
    }
    if (L.finished && !ed.fin) cerrarFms(c, k, ed, L)
  }
}
function jornadaFms(c: Ctx, k: Competencia, ed: Edicion, ronda: Partido[], j: number, L: LigaMotor): void {
  const bats = ronda.flatMap((x) => contar(c, x, `Jornada ${j + 1}`))
  for (const b of bats) registrar(c, b, { tier: k.tier, eco: eco(k), externo: true })
  ed.bats.push(...bats)
  ed.parts = [...L.competitors]
  ed.i = j + 1
  // la ciudad que se eligió para esa jornada; World Series va por países
  const real = venueName(L, j) as string, sede = real ? ciudadEn(real, k.enlace === 'fms_caribe' ? '' : (k.pais ?? '')) : ciudad(sedeDe(k, L.wsSede?.[j]))
  ed.ciudad = sede.nombre
  const d = demanda(c, { comp: k, ciudad: ed.ciudad, lugar: sede, mes: mesDe(c.dia), parts: ed.parts, interes: L.interes?.[j], entrada: P.publico.entrada[k.tier], marketing: MARKETING_FMS + apoyo(c, k), produccion: k.prod }).personas
  // el hype de la liga y las marcas que llenan el recinto cuentan igual que en la taquilla
  const van = c.fms.pandemia ? 0 : d * (0.72 + (L.hype ?? 50) / 180) * (1 + (fxVal(L.key, 'ticket') as number) / 2)
  ed.aforo = van ? (sede.sedes.find((x) => x[1] >= van) ?? sede.sedes.at(-1)!)[1] : 0
  const asist = Math.round(Math.min(ed.aforo, van))
  ed.asist += asist
  trasJornada(c, k, { pais: sede.pais || (k.pais ?? ''), asist, bats, hype: L.hype ?? 50 })
}
function cerrarFms(c: Ctx, k: Competencia, ed: Edicion, L: LigaMotor): void {
  ed.fin = true
  ed.camp = L.finalStandings[0]; ed.sub = L.finalStandings[1]
  const x = cuentaDe(c, L.key)
  ed.ing = Math.round(L.income ?? 0) + x.patrocinio + x.merch
  ed.gas = Math.round(gastoFichajes(L)) + x.produccion
  ed.nota = notaEvento(ed, k.prod)
  rematar(c, k, ed)
}

/** Lo que dicen los streamers de una jornada es su opinión en todas partes: la recuerdan para la siguiente. */
const streamer = (c: Ctx, quien: string): Mundo['streamers'][number] | undefined => c.m.streamers.find((x) => x.nombre === (STREAMERS as Record<string, { name: string }>)[quien]?.name)
function recogerStreams(c: Ctx, s: TemporadaMotor): void {
  for (const x of s.streams ?? []) {
    const visto = `${s.year}_${x.key}_st${x.j}`, k = enlazada(c.m, x.key), quien = streamer(c, x.who)
    if (!x.done || c.m.vistos[visto]) continue
    c.m.vistos[visto] = 1
    if (k && quien) comentarJornada(c, quien, k, x.j + 1, x.good)
  }
}

/* ---------- lo que la compañía mueve en cada liga ---------- */
function empuje(clave: string, que: keyof Empujes): number {
  if (!hayMundo()) return 0
  const k = enlazada(motor.mundo!, clave)
  return k ? empujes(contexto(), k)[que].v : 0
}
const PESO_OPINION = 0.0025
function ganasDeHablarBien(quien: string, clave: string): number {
  if (!hayMundo()) return 0
  const c = contexto(), k = enlazada(c.m, clave), x = streamer(c, quien)
  return k ? ((x?.op[k.id] ?? 0) * 0.7 + opinionDe(c, k.id) * 0.3) * PESO_OPINION : 0
}
/** Justo antes de jugarse una jornada: cuánto interesan sus cruces. Se apunta en la liga para el público de ese día. */
function cartelDe(L: LigaMotor, ronda: Partido[]): Cartel {
  if (!hayMundo()) return { interes: 0, taquilla: 1, visitas: [] }
  const x = valorarJornada(contexto(), ronda.map((m) => (m.b && !m.postponed ? [m.a, m.b] as const : null)), tablaDe(L))
  const j = L.played ?? 0
  L.interes = [...Array.from({ length: j }, (_, i) => L.interes?.[i] ?? 0), x.interes]
  return x
}
function alCobrar(clave: string, x: { taquilla: number; patrocinio: number; produccion: number }): void {
  if (!hayMundo()) return
  const n = cuentaDe(contexto(), clave)
  n.taquilla += x.taquilla; n.patrocinio += x.patrocinio; n.produccion += x.produccion
}
/** Pone el libro al día con lo que las ligas han cobrado y pagado. Se puede llamar las veces que haga falta. */
export function cuadrarCuentas(s: TemporadaMotor = temporada()): void {
  if (!hayMundo()) return
  const { income, views = 0, sponsors = 0, salaries, production } = s.fin
  cuadrar(contexto(s), { income, views, sponsors, salaries, production })
}

/* ---------- el paso del tiempo ---------- */
function alPasarDia(s: TemporadaMotor, dia: number): void {
  if (!motor.mundo) return
  asegurar()
  const c = contexto(s, dia)
  convocarIntl(c, s)
  recogerLigas(c, s)
  recogerEventos(c, s, dia)
  recogerStreams(c, s)
  cuadrarCuentas(s)
  pasarDia(c)
}
function alCerrarTemporada(s: TemporadaMotor): void {
  if (!motor.mundo) return
  const c = contexto(s, 364)
  recogerLigas(c, s)
  recogerEventos(c, s, 364)
  recogerStreams(c, s)
  cuadrarCuentas(s)
  cerrarAnio(c)
}
function alCambiarDeAnio(prev: TemporadaMotor): void {
  if (!motor.mundo) return
  const c: Ctx = { ...contexto(prev, 0), anio: prev.year + 1, dia: 0, enMisLigas: () => null }
  cambiarAnio(c, Object.keys(STYLES as Record<string, unknown>))
  for (const clave of Object.keys(c.m.vistos)) if (Number(clave.slice(0, 4)) < prev.year) delete c.m.vistos[clave]
}
function alEmpezarTemporada(): void {
  if (!motor.mundo) return
  asegurar()
  prepararAnio(contexto())
  mesConsejo(contexto(), false)
}
/** Al cambiar de ligas cambian las marcas que se pueden colocar y lo que el equipo propone. */
function alCambiarLigas(): void {
  if (!hayMundo()) return
  asegurar()
  mesConsejo(contexto(), false)
}
/** Antes de que el motor retoque niveles al cerrar, se acuerda el que hay. */
export function sincronizarNiveles(): void { const m = motor.mundo; if (m) for (const f of motor.freestylers) { const k = m.carreras[f.id]; if (k) sincronizar(f, k) } }

export function activarMundo(): void {
  conectarMundo({
    alCrear: iniciarMundo, alCargar, alCambiarLigas, alCerrarTemporada, alCambiarDeAnio, alEmpezarTemporada, alCobrar,
    alArrancar: () => { if (hayMundo()) cerrarPretemporada(contexto()) },
    alPasarDia: (s: TemporadaMotor, d: number) => { alPasarDia(s, d); sincronizarNiveles() },
    taquilla: (k: string) => 1 + empuje(k, 'taquilla'), visitas: (k: string) => 1 + empuje(k, 'visitas'), patrocinio: (k: string) => 1 + empuje(k, 'patrocinio'), produccion: (k: string) => 1 + empuje(k, 'produccion'),
    cartel: cartelDe, hypeInicial: (k: string) => empuje(k, 'hype'), permiso: () => { if (!hayMundo()) return () => true; const c = contexto(); return (id: string) => conPermiso(c, id) }, streamer: ganasDeHablarBien,
  })
}
