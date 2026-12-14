import { campana, conPeso, elegir, entre, hash, lim, media, prob, r1 } from './azar'
import { ALIAS_A, ALIAS_B, FUENTES, OFICIOS, type Fuente } from './datos/textos'
import { carrera, edad, hito, nombreDe, noticia } from './nucleo'
import { P } from './parametros'
import { ATRIBUTOS, type Atributo, type Atributos, type Carrera, type Ctx, type Etapa, type Identidad, type Meta, type Mundo, type Oficio, type Persona, type Personalidad } from './tipos'

/** Cuánto pesa cada atributo en el nivel general. */
export const PESOS: Atributos = { tecnica: 0.13, punchline: 0.13, flow: 0.11, metrica: 0.1, creatividad: 0.11, adaptacion: 0.09, consistencia: 0.09, escena: 0.08, improvisacion: 0.09, mentalidad: 0.07 }
/** En qué destaca cada estilo. */
export const ESTILO_ATRIBUTOS: Record<string, readonly Atributo[]> = {
  Punchline: ['punchline', 'consistencia'], Ingenio: ['creatividad', 'punchline'], Métrico: ['metrica', 'tecnica'], Flow: ['flow', 'escena'], Showman: ['escena', 'adaptacion'],
  Disonante: ['metrica', 'creatividad'], Teatral: ['escena', 'improvisacion'], Coherencia: ['adaptacion', 'consistencia'], Poético: ['creatividad', 'tecnica'],
}
const PERSONALIDADES: readonly Personalidad[] = ['ambicioso', 'leal', 'rebelde', 'profesional', 'mediatico', 'purista']
const METAS: readonly Meta[] = ['gloria', 'dinero', 'musica', 'respeto', 'internacional']
const IDENTIDAD_DE: Record<Personalidad, readonly Identidad[]> = {
  ambicioso: ['prestigiosa', 'profesional'], leal: ['tradicional', 'equipos'], rebelde: ['underground', 'experimental'], profesional: ['profesional', 'tecnica'], mediatico: ['espectaculo', 'equipos'], purista: ['underground', 'tecnica'],
}

export const nivelDe = (at: Atributos): number => ATRIBUTOS.reduce((a, k) => a + at[k] * PESOS[k], 0)
const mover = (at: Atributos, d: number): void => { for (const a of ATRIBUTOS) at[a] = lim(at[a] + d, 5, 99.5) }

/** Reparte un nivel en atributos según el estilo. `azarDe` da números de 0 a 1 para cada atributo. */
function repartir(nivel: number, estilo: string | undefined, azarDe: (a: string) => number): Atributos {
  const fuertes = ESTILO_ATRIBUTOS[estilo ?? ''] ?? []
  const at = Object.fromEntries(ATRIBUTOS.map((a) => [a, nivel + (azarDe(a) + azarDe(`${a}2`) - 1) * 16 + (fuertes.includes(a) ? 6 : 0)])) as Atributos
  for (let i = 0; i < 3; i++) mover(at, nivel - nivelDe(at))
  return at
}

/** Carrera de alguien que ya estaba en el juego: sus rasgos salen siempre iguales a partir del nombre. */
export function carreraExistente(f: Persona, anio: number): Carrera {
  const h = (x: string): number => hash(`${f.name}·${x}`)
  const veterania = (f.legend ? 5 : 0) + Math.max(0, f.fama - 70) / 8
  const nace = anio - Math.round(18 + h('edad') * 11 + veterania)
  const per = PERSONALIDADES[Math.floor(h('per') * PERSONALIDADES.length)]!
  const margen = Math.max(0, 27 - (anio - nace)) * (0.5 + h('pot') * 1.7)
  const k = base(f, nace, lim(f.nivel + margen, f.nivel, 97), per, METAS[Math.floor(h('meta') * METAS.length)]!, repartir(f.nivel, f.style, h))
  const trayectoria = Math.max(0, anio - nace - 17)
  Object.assign(k, {
    ident: IDENTIDAD_DE[per][h('ident') < 0.6 ? 0 : 1]!, forma: 45 + h('forma') * 25, conf: 45 + h('conf') * 20, mot: 55 + h('mot') * 35, exp: lim(trayectoria * 6 + f.fama / 4, 0, 90),
    rep: lim(f.fama * 0.55 + f.nivel * 0.35 - 12 + h('rep') * 12, 5, 95), musica: { n: h('mus') * 45, oy: Math.round(h('mus') ** 3 * f.fama * 400), foco: h('foco') * 25 },
    elo: Math.round(1000 + (f.nivel - 45) * 13 + (f.fama - 50) * 2), pts: Math.round((lim(f.nivel - 58, 0, 40) ** 2) * 2.2 + lim(f.fama - 60, 0, 40) * 8), base: r1((lim(f.fama - 72, 0, 30) ** 1.5) * 0.45 + (f.legend ? 14 : 0)),
  })
  return k
}

const base = (f: Persona, nace: number, pot: number, per: Personalidad, meta: Meta, at: Atributos): Carrera => ({
  id: f.id, nace, pot: r1(pot), at, sync: f.nivel, forma: 50, conf: 50, mot: 70, fat: 0, exp: 0, rep: 10, per, meta, ident: IDENTIDAD_DE[per][0]!, musica: { n: 5, oy: 0, foco: 5 },
  elo: 1000, pts: 0, t: nuevaTemporada(), anios: [], hitos: [], base: 0, ult: 0,
})
export const nuevaTemporada = (): Carrera['t'] => ({ b: 0, v: 0, ti: 0, pr: 0, ev: 0, racha: 0 })

/** Si el juego (u otra regla) cambió el nivel por su cuenta, los atributos le siguen. */
export function sincronizar(f: Persona, k: Carrera): void {
  if (f.nivel === k.sync) return
  mover(k.at, f.nivel - k.sync)
  k.sync = f.nivel
}
export function fijarNivel(f: Persona, k: Carrera): void { f.nivel = Math.round(lim(nivelDe(k.at), 15, 98)); k.sync = f.nivel }
/** Los atributos pueden subir entre temporadas sin que el nivel redondeado cambie todavía. */
export function mejorar(f: Persona, k: Carrera, que: Partial<Record<Atributo, number>>): void {
  sincronizar(f, k)
  for (const [a, d] of Object.entries(que) as [Atributo, number][]) k.at[a] = lim(k.at[a] + d, 5, 99.5)
  fijarNivel(f, k)
}

export function etapa(f: Persona, k: Carrera, anio: number): Etapa {
  if (k.retiro) return 'retirado'
  const e = edad(k, anio)
  if (f.nivel >= 86 || k.elo >= 1640) return 'elite'
  if (e >= 33) return 'veterano'
  if (k.anios.length + k.exp / 20 < 1.5 || (e < 20 && f.nivel < 68)) return 'promesa'
  return f.nivel >= 76 || k.exp > 55 ? 'consolidado' : 'emergente'
}

/* ---------- el día a día ---------- */
/** Cada semana la forma, la confianza y la motivación tiran hacia lo normal de cada uno. */
export function semana(c: Ctx, f: Persona, k: Carrera): void {
  const { m } = c
  sincronizar(f, k)
  const centro = 42 + k.at.consistencia * 0.16
  k.forma = lim(k.forma + (centro - k.forma) * 0.05 + campana(m) * (4.2 - k.at.consistencia / 40))
  k.conf = lim(k.conf + (52 - k.conf) * 0.03)
  k.mot = lim(k.mot + ((k.per === 'profesional' ? 70 : 63) - k.mot) * 0.012 + campana(m) * 0.7)
  k.fat = lim(k.fat - 7)
  if (k.baja && k.baja.hasta <= c.anio * 366 + c.dia) delete k.baja
  if (!k.baja && prob(m, 0.0005 + k.fat / 60000)) darBaja(c, f, k)
}
function darBaja(c: Ctx, f: Persona, k: Carrera): void {
  const que = k.mot < 35 ? 'un descanso por salud mental' : elegir(c.m, ['un problema en la voz', 'una lesión', 'motivos personales'] as const)
  const dias = Math.round(entre(c.m, 25, 110))
  const t = c.dia + dias
  k.baja = { hasta: t < 365 ? c.anio * 366 + t : (c.anio + 1) * 366 + t - 365, que }
  if (f.fama >= 78) { noticia(c, 'talento', 2, `${f.name} para unos ${Math.round(dias / 30) || 1} meses por ${que}.`, { f: f.id }); hito(c, k, 'lesion', `Se aparta por ${que}`) }
}

/* ---------- cierre de año ---------- */
export interface CambioAnual { id: string; antes: number; despues: number; por: string }

/**
 * Un año de evolución: la distancia a su techo, la edad, la motivación y lo que ha competido mandan;
 * el azar solo matiza. Nadie «tiene» que llegar a su potencial.
 */
export function evolucionar(c: Ctx, f: Persona, k: Carrera): CambioAnual {
  const { m } = c
  const D = P.desarrollo
  const antes = k.sync
  const e = edad(k, c.anio)
  const juventud = e <= P.edad.pico ? 1 : lim(1 - (e - P.edad.pico) / 8, 0, 1)
  const practica = 0.55 + Math.min(1, k.t.b / 14) * 0.6
  const crece = Math.max(0, k.pot - nivelDe(k.at)) * D.ritmo * juventud * (0.45 + k.mot / 110) * practica
  const oxido = k.t.b === 0 ? 0.9 : 0
  const baja = (e > P.edad.declive ? (e - P.edad.declive) * D.declive * (1.15 - k.at.mentalidad / 250) : 0) + oxido + (k.musica.foco > 60 ? 1 : 0)
  // quien ha ganado algo este año no se hunde en invierno por mala suerte
  let suerte = campana(m) * D.azar
  if (k.t.ti) suerte = Math.abs(suerte) * 0.6
  let por = crece > baja + 0.5 ? (practica > 0.95 ? 'competir mucho' : 'su margen de mejora') : baja > crece + 0.5 ? (k.t.b === 0 ? 'no competir' : 'el paso de los años') : 'un año estable'
  if (e <= 24 && k.pot - antes > 10 && prob(m, 0.07 * (k.mot / 70))) { suerte += entre(m, 4, 8); por = 'un salto de calidad'; hito(c, k, 'irrupcion', 'Da un salto de calidad enorme'); if (f.fama > 45) noticia(c, 'talento', 2, `${f.name} explota: con ${e} años ya es de lo más serio de ${f.country}.`, { f: f.id }) }
  const fuertes = ESTILO_ATRIBUTOS[f.style ?? ''] ?? []
  for (const a of ATRIBUTOS) {
    const cuerpo = a === 'flow' || a === 'improvisacion' || a === 'adaptacion' ? 1.4 : a === 'mentalidad' || a === 'escena' ? 0.35 : 1
    k.at[a] = lim(k.at[a] + (crece + suerte) * (fuertes.includes(a) ? 1.15 : 0.96) - baja * cuerpo + campana(m) * D.vaiven, 5, 99.5)
  }
  // cerca de la cima cuesta mucho mantenerse
  const n = nivelDe(k.at)
  if (n > 91) mover(k.at, (91 - n) * 0.25)
  if (e > 26) k.pot = Math.max(nivelDe(k.at), k.pot - 1.2)
  else k.pot = r1(lim(k.pot + campana(m) * 1.4, nivelDe(k.at), 98))
  fijarNivel(f, k)
  return { id: f.id, antes, despues: f.nivel, por }
}

/** Fama y reputación se acercan a lo que uno es hoy; las leyendas la pierden más despacio. */
export function asentarFama(c: Ctx, f: Persona, k: Carrera): void {
  const meta = lim(f.nivel * 0.9 + k.rep * 0.12 + lim(k.t.pr / 14, 0, 12) + k.musica.n * 0.04 - (k.t.b ? 0 : 6), 4, 97)
  const ritmo = f.fama > meta ? 0.07 - Math.min(0.045, legadoRapido(k) / 2200) : 0.17
  f.fama = Math.round(lim(f.fama + (meta - f.fama) * ritmo + campana(c.m) * 0.8, 3, 99))
  k.rep = lim(k.rep + lim(k.t.ti * 2 + k.t.v * 0.12 - 1.2, -2, 6), 3, 99)
}
export const legadoRapido = (k: Carrera): number => k.base + k.hitos.reduce((a, h) => a + (h.peso ?? 0), 0)

/** Probabilidad de dejarlo este año. La edad ayuda, pero no decide sola: hay quien sigue con 40 y quien lo deja con 27. */
export function probRetiro(f: Persona, k: Carrera, anio: number): number {
  const e = edad(k, anio)
  if (e < P.edad.retiroMin && k.mot > 18) return k.t.b === 0 && f.nivel < 58 && k.anios.length > 2 ? 0.06 : 0.004
  const años = Math.max(0, e - P.edad.retiroMin)
  const caida = k.anios.length > 1 ? lim((k.anios[k.anios.length - 2]![1] - f.nivel) / 20, 0, 0.25) : 0
  const sinSitio = k.t.b <= 1 ? 0.1 : 0
  const p = 0.0016 * años ** 1.75 + lim((55 - k.mot) / 190, 0, 0.3) + caida + sinSitio + (k.musica.foco > 65 ? 0.08 : 0) + (f.nivel < 60 ? 0.07 : 0)
  return lim(p * (f.fama > 88 ? 0.6 : 1) * (k.per === 'purista' ? 0.8 : 1) * (f.custom ? 0.35 : 1) * (k.t.ti ? 0.5 : 1), 0, 0.75)
}
function motivoRetiro(f: Persona, k: Carrera, anio: number): string {
  const e = edad(k, anio)
  if (k.musica.foco > 60) return 'se centra en la música'
  if (k.mot < 30) return 'ha perdido la motivación'
  if (k.t.b <= 1) return 'ya no le llegan invitaciones'
  if (e >= 36) return `cierra una carrera larga a los ${e} años`
  return f.fama > 85 ? 'quiere irse estando arriba' : 'empieza una etapa nueva'
}
export function elegirOficio(m: Mundo, f: Persona, k: Carrera): Oficio {
  const opciones: [Oficio, number][] = [
    ['juez', k.rep * 0.5 + k.at.consistencia * 0.3 - 20], ['streamer', (k.per === 'mediatico' ? 40 : 8) + f.fama * 0.25 - 8], ['host', k.at.escena * 0.4 - 12], ['entrenador', k.exp * 0.4 + (k.per === 'leal' ? 15 : 0)],
    ['organizador', (k.per === 'ambicioso' || k.per === 'rebelde' ? 22 : 6) + k.rep * 0.12], ['musica', k.musica.foco * 1.1 + k.musica.n * 0.4], ['comentarista', k.at.punchline * 0.2 + f.fama * 0.1], ['ojeador', k.exp * 0.18 + 5], ['manager', (k.per === 'profesional' ? 22 : 7) + k.rep * 0.1], ['empleado', 18],
  ]
  return conPeso(m, opciones, (o) => Math.max(0, o[1]))[0]
}
export function retirar(c: Ctx, f: Persona, k: Carrera): void {
  const motivo = motivoRetiro(f, k, c.anio)
  const oficio = k.musica.foco > 60 ? 'musica' : elegirOficio(c.m, f, k)
  k.retiro = { a: c.anio, motivo, oficio }
  f.retirado = c.anio
  f.exclusivo = undefined
  k.rep_org = undefined
  const titulos = k.hitos.filter((h) => h.tipo === 'titulo').length
  hito(c, k, 'retiro', `Deja de competir: ${motivo}`)
  const grande = f.fama >= 80 || legadoRapido(k) > 45
  if (grande || f.fama >= 66) noticia(c, 'retiro', grande ? 3 : 2, `${f.name} se retira a los ${edad(k, c.anio)} años: ${motivo}. ${titulos ? `Deja ${titulos} título${titulos === 1 ? '' : 's'} y ` : 'Ahora '}${titulos ? 'ahora ' : ''}empieza como ${OFICIOS[oficio]}.`, { f: f.id })
}

/** Alguien que se fue vuelve a competir. Pasa muy de vez en cuando. */
export const podriaVolver = (f: Persona, k: Carrera, anio: number): boolean => !!k.retiro && anio - k.retiro.a >= 1 && anio - k.retiro.a <= 3 && edad(k, anio) < 36 && f.fama >= 60

/* ---------- gente nueva ---------- */
export interface DatosNuevo { pais: string; estilo: string; fuente: Fuente; nombre: string }
export function nombreNuevo(m: Mundo, usados: Set<string>): string {
  for (let i = 0; i < 80; i++) {
    const b = elegir(m, ALIAS_B)
    const n = `${elegir(m, ALIAS_A)}${b ? ` ${b}` : ''}`
    if (!usados.has(n.toLowerCase())) { usados.add(n.toLowerCase()); return n }
  }
  for (let i = 2; ; i++) { const n = `${elegir(m, ALIAS_A)} ${i * 11}`; if (!usados.has(n.toLowerCase())) { usados.add(n.toLowerCase()); return n } }
}
/** Nace un freestyler: la mayoría serán del montón, y muy pocos tienen techo de leyenda. */
export function crearNuevo(c: Ctx, d: DatosNuevo): { f: Persona; k: Carrera } {
  const { m } = c
  const años = Math.round(entre(m, P.edad.debutMin, P.edad.debutMax))
  const nivel = Math.round(lim(53 + (años - 18) * 1.4 + campana(m) * 5.5, 38, 72))
  const pot = lim(nivel + 11 + Math.abs(campana(m)) * 13 + (prob(m, 0.05) ? 8 : 0), nivel + 3, 97)
  const f: Persona = { id: c.nuevoId('f'), name: d.nombre, country: d.pais, nivel, fama: Math.round(entre(m, 12, 40)), hype: Math.round(entre(m, 10, 40)), style: d.estilo, photo: null, legend: false, nuevo: true }
  const k = base(f, c.anio - años, pot, elegir(m, PERSONALIDADES), elegir(m, METAS), repartir(nivel, d.estilo, () => entre(m, 0, 1)))
  k.ident = elegir(m, IDENTIDAD_DE[k.per])
  k.mot = entre(m, 60, 95)
  k.rep = entre(m, 4, 16)
  k.elo = Math.round(1000 + (nivel - 45) * 9)
  k.musica = { n: entre(m, 0, 30), oy: 0, foco: k.meta === 'musica' ? 25 : 6 }
  k.origen = FUENTES[d.fuente]
  hito(c, k, 'debut', `Aparece en ${FUENTES[d.fuente]} de ${d.pais}`)
  return { f, k }
}

/** Nota media de alguien para el mundo: lo que rinde ahora mismo. */
export const valorActual = (f: Persona, k: Carrera): number => f.nivel * 0.8 + (k.elo - 1000) / 40 + (k.forma - 50) * 0.08
export const mediaNivel = (c: Ctx, ids: readonly string[]): number => media(ids.map((id) => c.persona(id)?.nivel ?? 60))
export const etiqueta = (c: Ctx, id: string): string => { const k = carrera(c.m, id); return k?.retiro ? `${nombreDe(c, id)} (ya no compite)` : nombreDe(c, id) }
