import { lim } from './azar'
import { legadoRapido } from './carreras'
import { anotarRecord } from './cierre'
import { activos, coma, comp, edad, hito, noticia } from './nucleo'
import { P } from './parametros'
import type { Carrera, Ctx, Persona } from './tipos'

/**
 * Dos preguntas distintas: quién está mejor AHORA y quién ha sido MÁS GRANDE.
 * Las dos se calculan sumando partes que se enseñan en pantalla.
 */
export interface Parte { txt: string; v: number }
export interface Puesto { id: string; pts: number; partes: Parte[] }

const r = (x: number): number => Math.round(x * 10) / 10
/** Ranking actual (0 a 100): resultados con peso de rival, puntos de torneos, forma y regularidad. */
export function puntosActuales(k: Carrera): Puesto {
  const W = P.ranking
  const ult = k.anios.at(-1)
  const b = k.t.b + (ult?.[3] ?? 0) * 0.5, v = k.t.v + (ult?.[4] ?? 0) * 0.5
  const regular = b ? (v / b) * Math.min(1, b / 10) * 100 : 0
  const partes = [
    { txt: 'Resultados según el rival', v: r(lim((k.elo - 1000) / 7.5) * W.elo) }, { txt: 'Títulos y rondas de los últimos años', v: r(100 * (1 - Math.exp(-k.pts / 1500)) * W.puntos) },
    { txt: 'Estado de forma', v: r(k.forma * W.forma) }, { txt: 'Regularidad', v: r(regular * W.consistencia) },
  ]
  return { id: k.id, pts: r(partes.reduce((a, p) => a + p.v, 0)), partes }
}
export function rankingActual(c: Ctx, filtro: (f: Persona) => boolean = () => true): Puesto[] {
  return activos(c).filter(({ f }) => filtro(f)).map(({ k }) => puntosActuales(k)).sort((a, b) => b.pts - a.pts)
}
export function rankingTemporada(c: Ctx): { id: string; v: number; b: number; ti: number; pts: number }[] {
  return activos(c).filter(({ k }) => k.t.b > 0).map(({ k }) => ({ id: k.id, v: k.t.v, b: k.t.b, ti: k.t.ti, pts: k.t.v * 3 + k.t.ti * 12 })).sort((a, b) => b.pts - a.pts || b.v / b.b - a.v / a.b)
}

/** Legado: no baja nunca y no depende de si sigues compitiendo. */
export function legado(f: Persona, k: Carrera): Puesto {
  const titulos = k.hitos.filter((h) => h.tipo === 'titulo').reduce((a, h) => a + (h.peso ?? 0), 0)
  const finales = k.hitos.filter((h) => h.tipo === 'final').reduce((a, h) => a + (h.peso ?? 0), 0)
  const momentos = k.hitos.filter((h) => h.tipo === 'sorpresa').reduce((a, h) => a + (h.peso ?? 0), 0)
  const victorias = k.anios.reduce((a, y) => a + y[4], 0) + k.t.v
  const pico = Math.max(f.fama, ...k.anios.map((y) => y[2]))
  const partes = [
    { txt: 'Trayectoria anterior a tu partida', v: r(k.base) }, { txt: 'Títulos, según la categoría', v: r(titulos) }, { txt: 'Finales perdidas', v: r(finales) }, { txt: 'Batallas históricas', v: r(Math.min(15, momentos)) },
    { txt: 'Años entre los diez mejores', v: r((k.top?.anios ?? 0) * 3.5 + (k.top?.mejor === 1 ? 8 : 0)) }, { txt: 'Longevidad', v: r(Math.min(12, k.anios.filter((y) => y[3] > 0).length * 0.7)) }, { txt: 'Victorias', v: r(Math.min(15, victorias * 0.04)) }, { txt: 'Influencia en su mejor momento', v: r(lim(pico - 60, 0, 40) * 0.3) },
  ].filter((p) => p.v > 0)
  return { id: k.id, pts: r(partes.reduce((a, p) => a + p.v, 0)), partes }
}
export function rankingLegado(c: Ctx, n = 100): Puesto[] {
  const todos = [...c.gente, ...c.retirados].flatMap((f) => { const k = c.m.carreras[f.id]; return k ? [{ f, k, v: legadoRapido(k) + f.fama * 0.1 }] : [] }).sort((a, b) => b.v - a.v).slice(0, n * 3)
  return todos.map(({ f, k }) => legado(f, k)).sort((a, b) => b.pts - a.pts).slice(0, n)
}
/** Títulos de una competencia, de más a menos. */
export function titulosDe(c: Ctx, idComp: string): { id: string; n: number; anios: number[] }[] {
  const m = new Map<string, number[]>()
  for (const h of comp(c.m, idComp)?.hist ?? []) if (h.camp) m.set(h.camp, [...(m.get(h.camp) ?? []), h.a])
  return [...m].map(([id, anios]) => ({ id, n: anios.length, anios })).sort((a, b) => b.n - a.n || b.anios.at(-1)! - a.anios.at(-1)!)
}

/* ---------- cierre de año ---------- */
export function cerrarRankings(c: Ctx): void {
  const lista = rankingActual(c)
  c.m.rankings.push({ a: c.anio, top: lista.slice(0, 10).map((x) => [x.id, x.pts]) })
  lista.slice(0, 10).forEach((x, i) => {
    const k = c.m.carreras[x.id]!
    k.top = { anios: (k.top?.anios ?? 0) + 1, mejor: Math.min(k.top?.mejor ?? 99, i + 1) }
    if (i === 0) hito(c, k, 'podio', `Acaba ${c.anio} en lo más alto del ranking mundial`)
  })
  const uno = lista[0] && c.persona(lista[0].id)
  if (uno) noticia(c, 'record', 3, `${uno.name} cierra ${c.anio} como número uno del mundo.`, { f: uno.id })
  records(c)
  for (const { k } of activos(c)) k.pts = Math.round(k.pts * P.ranking.caducidad)
}
function records(c: Ctx): void {
  for (const { f, k } of activos(c)) {
    if (k.t.ti >= 3) anotarRecord(c, 'titulos_anio', `más títulos en un año, ${k.t.ti} de ${f.name}`, k.t.ti, { f: f.id })
    const total = k.hitos.filter((h) => h.tipo === 'titulo').length
    if (total >= 5) anotarRecord(c, 'titulos', `más títulos en toda una carrera, ${total} de ${f.name}`, total, { f: f.id })
    if (k.elo >= 1700) anotarRecord(c, 'elo', `puntuación más alta de la historia, ${k.elo} de ${f.name}`, k.elo, { f: f.id })
    const e = edad(k, c.anio)
    if (k.t.ti && e <= 18) anotarRecord(c, 'joven', `título más precoz, ${f.name} con ${e} años`, 100 - e, { f: f.id })
    if (k.t.ti && e >= 35) anotarRecord(c, 'veterano', `título con más edad, ${f.name} con ${e} años`, e, { f: f.id })
  }
}
export const MINIMO_SALON = 62
/** Entran como mucho dos por año, y solo con una carrera que lo justifique. */
export function salonDeLaFama(c: Ctx): void {
  const dentro = new Set(c.m.salon.map((x) => x.f))
  const candidatos = [...c.retirados, ...c.gente].flatMap((f) => {
    const k = c.m.carreras[f.id]
    if (!k || dentro.has(f.id) || (k.retiro ? c.anio - k.retiro.a < 1 : edad(k, c.anio) < 37)) return []
    const l = legado(f, k)
    return l.pts >= MINIMO_SALON ? [{ f, k, pts: l.pts }] : []
  }).sort((a, b) => b.pts - a.pts).slice(0, 2)
  for (const { f, k, pts } of candidatos) {
    k.salon = c.anio
    c.m.salon.push({ f: f.id, a: c.anio, legado: pts })
    hito(c, k, 'salon', 'Entra en el Salón de la Fama')
    noticia(c, 'record', 3, `${f.name} entra en el Salón de la Fama.`, { f: f.id })
  }
}
/** El debate de siempre: quién es el GOAT, y por cuánto. */
export interface Goat { primero: Puesto; segundo?: Puesto; claro: boolean; txt: string }
export function goat(c: Ctx): Goat | null {
  const [a, b] = rankingLegado(c, 2)
  if (!a) return null
  const dif = b ? a.pts - b.pts : 99
  const na = c.persona(a.id)?.name ?? '—', nb = b ? (c.persona(b.id)?.name ?? '—') : ''
  const txt = dif > 25 ? `Hoy casi nadie discute a ${na}.` : dif > 8 ? `${na} va por delante, pero ${nb} tiene argumentos.` : `Debate abierto entre ${na} y ${nb}: les separan ${coma(dif)} puntos de legado.`
  return { primero: a, segundo: b, claro: dif > 25, txt }
}
