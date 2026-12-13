/**
 * Partidas completas con azar fijo. Las mismas funciones se ejecutan en el juego
 * original (para crear la referencia) y en los módulos (para compararlos).
 * `g` da acceso a las funciones del juego por su nombre.
 */
import { createHash } from 'node:crypto'

/** Huella corta de un estado. Solo cuenta si hay foto o no: antes iban incrustadas y ahora son archivos. */
export const huella = (texto) =>
  createHash('sha1').update(texto.replace(/"(?:data:image|img)\/[^"]*"/g, '"foto"')).digest('hex').slice(0, 12)

/** Azar repetible (mulberry32). */
export function azar(semilla) {
  let a = semilla
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const ESCENARIOS = [
  { nombre: 'empresario desde cero, 3 temporadas', semilla: 11, modo: 'empresario', estrellas: 0, ligas: ['fms_espana'], baratos: true, temporadas: 3 },
  { nombre: 'empresario con 4 ligas y ranking de ascenso', semilla: 22, modo: 'empresario', estrellas: 4, ligas: ['fms_espana', 'fms_argentina', 'fms_mexico', 'fms_chile'], internacional: true, ascenso: 'rank', temporadas: 2 },
  { nombre: 'empresario con FMS Under y Vida o muerte', semilla: 33, modo: 'empresario', estrellas: 3, ligas: ['fms_espana', 'fms_colombia'], ascenso: 'under', vom: true, temporadas: 2 },
  { nombre: 'sandbox con todas las ligas', semilla: 44, modo: 'sandbox', ligas: 'todas', internacional: true, temporadas: 2 },
  { nombre: 'pandemia', semilla: 55, modo: 'pandemia', estrellas: 2, ligas: ['fms_mexico', 'fms_peru'], temporadas: 2 },
  { nombre: 'a mano: 9 jornadas, Internacional y Under', semilla: 66, modo: 'empresario', estrellas: 4, ligas: ['fms_espana', 'fms_argentina', 'fms_mexico', 'fms_chile'], internacional: true, ascenso: 'under', vom: true, aMano: true, temporadas: 2 },
  { nombre: 'a mano: formato de 5 jornadas con World Series', semilla: 77, modo: 'sandbox', ligas: 'todas', formato: 'ws', internacional: true, aMano: true, temporadas: 2 },
  { nombre: 'a mano: formato de 11 jornadas', semilla: 88, modo: 'empresario', estrellas: 3, ligas: ['fms_espana', 'fms_peru'], formato: 'f11', ascenso: 'rank', aMano: true, temporadas: 2 },
]

export function completarLigas(g, baratos) {
  const s = g.cur()
  for (const k of s.activeKeys) {
    const L = s.leagues[k]
    const d = g.ldef(k)
    const locales = g.state.freestylers.filter((f) => !d.countries || d.countries.includes(f.country)).sort((a, b) => (baratos ? a.fama - b.fama : b.fama - a.fama) || (a.name < b.name ? -1 : 1))
    for (const f of locales) {
      if (L.competitors.length >= g.lgSize(k)) break
      if (!L.competitors.includes(f.id)) g.toggleSign(k, f.id, true)
    }
    // Vida o muerte: si nos toca elegir, juega el último del line up que se pueda
    for (const [P, n] of [[L.po, 1], [L.po2, 2]]) {
      for (const id of [...L.competitors].reverse()) if (P?.b && !P.a) g.poPickA(k, id, n)
    }
    for (const x of g.SPEAKERS) if (!g.spkList(L).length && !g.spkBusy(s, k, x)) g.setSpeaker(k, x.name)
    for (const x of g.DJS) if (!L.dj && !g.djBusy(s, k, x)) g.setDJ(k, x.name)
    const jurados = baratos ? [...g.JUDGES].sort((a, b) => a.cost - b.cost || (a.name < b.name ? -1 : 1)) : g.JUDGES
    for (const x of jurados) if (g.jdList(s, k).length < 5 && !g.jdBusy(s, k, x)) g.setJudge(k, x.name)
  }
  g.autoCalendar()
}

/** Lo que haría el jugador en cada aviso, eligiendo siempre la opción automática. */
function resolverPausa(g, s, r) {
  const L = s.leagues[r.key]
  const acciones = {
    uq: () => g.uqAuto(s, r.uq),
    replace: () => g.uqAutoReplace(s, r.key),
    vote: () => g.rbResolveVote(s, []),
    lineup: () => { (r.key === g.INTL.key ? s.intl : L).lu.shown = true },
    ijud: () => g.intlJdAuto(s),
    ispk: () => g.intlSpkAuto(s),
    pairs: () => { L.pv[r.j].shown = true },
    under: () => { g.underByDay(s)[s.day].presented = true },
    rb: () => { (r.key === g.INTL.key ? s.intl : g.rbEvent(s, r.key)).presented = true },
    fu: () => { L.fu.presented = true },
    fms: () => { L.shown[L.played] = true },
    stream: () => {}, // se aplican solos al aparecer
    exhib: () => {},
    true: () => {
      g.venueEnsure(L, L.played) // sede de la jornada: puede haber eventos de ciudad
      if (g.isWSF(r.key)) { g.wsAuto(r.key); g.wsConfirm(r.key) }
      else { g.autoFillPairs(r.key); g.confirmRound(r.key) }
    },
  }
  const accion = acciones[String(r.pause)]
  if (!accion) throw new Error(`Pausa sin resolver: ${r.pause}`)
  accion()
}

function jugarAMano(g, alPasarDias) {
  const s = g.cur()
  s.activeKeys.forEach((k) => g.setManual(k, true))
  const pausas = {}
  for (let i = 0; i < 4000 && s.phase === 'live'; i++) {
    const r = g.simulateDay(false)
    if (r?.pause) {
      pausas[r.pause] = (pausas[r.pause] ?? 0) + 1
      resolverPausa(g, s, r)
    }
    if (i % 60 === 0) alPasarDias()
  }
  return pausas
}

export function jugarTemporada(g, alPasarDias) {
  const s = g.cur()
  s.activeKeys.forEach((k) => { s.leagues[k].manual = false })
  for (let i = 0; i < 2000 && s.phase === 'live'; i++) {
    const r = g.simulateDay(true)
    if (r?.pause === 'vote') g.rbResolveVote(s, [])
    if (r?.uq) r.uq.done = true
    if (i % 60 === 0) alPasarDias()
  }
}

function resumen(g) {
  const s = g.cur()
  const nombre = (id) => g.fby(id)?.name ?? null
  return {
    temporada: s.year,
    fase: s.phase,
    dia: s.day,
    dinero: Math.round(g.state.company.money),
    estrellas: g.state.company.stars,
    reputacion: Math.round(g.state.company.reputation * 10) / 10,
    internacional: nombre(s.intl?.champion),
    redBull: nombre(s.rb?.inter?.champion),
    ligas: Object.fromEntries(s.activeKeys.map((k) => [k, g.computeStandings(s.leagues[k]).map((f) => nombre(f.id))])),
  }
}

/** Palmarés, MVP y estadísticas: lo que enseñan las pantallas de historial. */
function consultas(g) {
  const s = g.cur()
  return [
    g.state.freestylers.map((f) => g.titlesOf(f.id)),
    g.palmaresComps().map((c) => g.compChampions(c)),
    g.allMVPs(),
    g.seasonChampList(s),
    g.seasonTopBattles(s, 10),
    g.seasonTopFreestylers(s, 10),
    g.seasonAllFreestylerViews(s),
    g.rbIntChampId(),
  ]
}

/** Juega el escenario y devuelve resúmenes legibles y huellas del estado completo. */
export function jugar(g, e) {
  const huellas = []
  const marcar = () => huellas.push(huella(JSON.stringify([g.state.company, g.state.freestylers, g.state.seasons])))
  g.state.ui.slot = 1
  g.state.ui.gameMode = e.modo
  if (e.modo === 'sandbox') g.unlockSandbox()
  g.crearPartida('Prueba')
  if (e.estrellas) g.state.company.stars = e.estrellas
  const temporadas = []
  for (let t = 0; t < e.temporadas; t++) {
    const s = g.cur()
    const ligas = e.ligas === 'todas' ? [...g.LEAGUES.map((l) => l.key), g.WS.key] : e.ligas
    for (const k of ligas) if (!s.activeKeys.includes(k)) g.toggleLeague(k)
    if (e.internacional) {
      if (!s.intlEnabled) g.toggleIntl()
      if (!s.intl.sede) g.setIntlSede(g.SEDES.find((c) => !g.fmsSedeBlocked().includes(c)))
    }
    if (e.ascenso && t === 0) g.setAscMode(e.ascenso)
    if (e.vom && t === 0) g.toggleVom()
    if (e.formato && t === 0) g.setFormat(e.formato)
    // dinero de sobra: aquí se prueba la simulación, no la quiebra
    if (t === 0 && e.estrellas) g.state.company.money = 2e7
    completarLigas(g, e.baratos)
    const pendientes = g.preseasonIssues(s)
    marcar()
    g.startSeason()
    if (s.phase !== 'live') { temporadas.push({ temporada: s.year, noEmpieza: pendientes }); break }
    const pausas = e.aMano ? jugarAMano(g, marcar) : jugarTemporada(g, marcar)
    marcar()
    temporadas.push({ ...resumen(g), ...(pausas && { pausas }), consultas: huella(JSON.stringify(consultas(g))) })
    g.nextSeason()
  }
  return { temporadas, huellas }
}
