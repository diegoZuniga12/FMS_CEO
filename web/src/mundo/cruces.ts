import { lim } from './azar'
import { legadoRapido } from './carreras'
import { NOMBRE_ATRIBUTO } from './datos/textos'
import { duelo, hoy, nombreDe } from './nucleo'
import { P } from './parametros'
import { NOMBRE_RELACION } from './registro'
import { ATRIBUTOS, type Carrera, type Ctx, type Duelo, type Persona } from './tipos'

/**
 * Cuánto interesa un cruce, de 0 a 100. Es una suma de partes, cada una con su máximo, y los máximos suman 100:
 * lo que se enseña en pantalla es exactamente la cuenta. Un cruce llega arriba del todo con dos figuras parejas
 * y con títulos que además tengan cuentas pendientes o se jueguen la liga.
 */
export interface ParteCruce { nombre: string; txt: string; v: number; max: number }
export interface ValorCruce { a: string; b: string; total: number; partes: ParteCruce[] }
/** Clasificación antes de la jornada y parte de la liga ya jugada (0 a 1). */
export interface Tabla { orden: readonly string[]; avance: number }
interface Lado { f: Persona; k: Carrera }

const M = P.cruces.max
/** Desde aquí un cruce es de los que llenan por sí solos. */
export const ESTELAR = 66
const ESCALA = [[80, 'Histórico'], [ESTELAR, 'Estelar'], [54, 'Muy bueno'], [42, 'Bueno'], [28, 'Normal'], [0, 'Flojo']] as const
export const nombreInteres = (total: number): string => ESCALA.find(([desde]) => total >= desde)![1]
const mezcla = (x: number, y: number, mayor = 0.55): number => Math.max(x, y) * mayor + Math.min(x, y) * (1 - mayor)
const parte = (nombre: string, max: number, de0a1: number, txt: string): ParteCruce => ({ nombre, max, v: Math.round(lim(de0a1, 0, 1) * max), txt })

function nombres(a: Lado, b: Lado): ParteCruce {
  const fama = mezcla(a.f.fama, b.f.fama), hype = ((a.f.hype ?? 40) + (b.f.hype ?? 40)) / 2
  const x = (fama * 0.85 + hype * 0.15 - 25) / 71
  return parte('Nombres', M.nombres, lim(x, 0, 1) ** 1.6, x > 0.87 ? 'Dos de los más conocidos' : x > 0.6 ? 'Los dos tienen tirón' : x > 0.35 ? 'Conocidos por los aficionados' : 'Aún les falta nombre')
}
function nivel(a: Lado, b: Lado): ParteCruce {
  const x = ((a.f.nivel + b.f.nivel) / 2 - 45) / 51
  return parte('Nivel', M.nivel, lim(x, 0, 1) ** 1.6, x > 0.82 ? 'Nivel de lo mejor del mundo' : x > 0.6 ? 'Nivel alto' : x > 0.35 ? 'Nivel medio' : 'Nivel bajo')
}
function igualdad(a: Lado, b: Lado): ParteCruce {
  const dif = Math.abs(a.f.nivel - b.f.nivel), mejor = a.f.nivel >= b.f.nivel ? a.f : b.f
  return parte('Igualdad', M.igualdad, 1 - dif / 15, dif <= 3 ? 'Puede ganar cualquiera' : dif <= 8 ? `${mejor.name} parte con algo de ventaja` : dif <= 13 ? `${mejor.name} es favorito claro` : `${mejor.name} es muy superior`)
}
/** Competencias de peso que tiene en su poder. */
const vigentes = (c: Ctx, id: string): string[] => c.m.comps.filter((k) => k.activa && 'GOD S A'.includes(k.tier) && k.hist.at(-1)?.camp === id).map((k) => k.nombre)
/** Cuentan los títulos ganados, la trayectoria anterior a la partida y, aparte, llegar como campeón vigente. */
function palmares(c: Ctx, a: Lado, b: Lado): ParteCruce {
  const [x, y] = [a, b].map(({ f, k }) => ({ f, tiene: vigentes(c, f.id), n: k.hitos.filter((h) => h.tipo === 'titulo').length, peso: 1 - Math.exp(-legadoRapido(k) / P.cruces.legado) })) as [Campeon, Campeon]
  const bonus = (z: Campeon): number => lim(z.peso + (z.tiene.length ? 0.2 : 0), 0, 1)
  return parte('Palmarés', M.palmares, mezcla(bonus(x), bonus(y)), textoPalmares(x, y))
}
interface Campeon { f: Persona; tiene: string[]; n: number; peso: number }
function textoPalmares(x: Campeon, y: Campeon): string {
  const grande = (z: Campeon): boolean => z.n > 0 || z.peso > 0.4
  if (x.tiene.length && y.tiene.length) return 'Campeón contra campeón'
  const campeon = [x, y].find((z) => z.tiene.length)
  if (campeon) return `${campeon.f.name}, campeón de ${campeon.tiene[0]}`
  if (grande(x) && grande(y)) return 'Los dos tienen palmarés'
  const uno = [x, y].find(grande)
  return uno ? `Solo ${uno.f.name} tiene palmarés` : 'Ninguno ha ganado algo grande'
}
function estilos(a: Lado, b: Lado): ParteCruce {
  const distintos = a.f.style !== b.f.style, forma = (a.k.forma + b.k.forma) / 2
  const clave = [...ATRIBUTOS].sort((x, y) => Math.abs(a.k.at[y] - b.k.at[y]) - Math.abs(a.k.at[x] - b.k.at[x]))[0]!
  return parte('Estilos y forma', M.estilos, (distintos ? 0.5 : 0.1) + lim((forma - 35) / 80, 0, 0.5), `${distintos ? `Chocan en ${NOMBRE_ATRIBUTO[clave].toLowerCase()}` : 'Mismo estilo'}${forma >= 60 ? ' y llegan en forma' : forma < 42 ? ' y llegan en mala racha' : ''}`)
}
const RECIENTE = 120
function historia(c: Ctx, d: Duelo | undefined): ParteCruce {
  const veces = d ? d.va + d.vb : 0
  if (!d || !veces) return parte('Historia', M.historia, 0.35, 'Primer cruce entre ellos en tu partida')
  if (hoy(c) - d.ult < RECIENTE) return parte('Historia', M.historia, 0, 'Se cruzaron hace muy poco')
  const tipo = d.tipo === 'clasico' ? 0.3 : d.tipo ? 0.15 : 0
  return parte('Historia', M.historia, 0.15 + (d.riv / 100) * 0.7 + tipo + (d.pol ?? 0) * 0.2, d.pol ? 'Su última batalla acabó en polémica' : `${d.tipo ? NOMBRE_RELACION[d.tipo] : 'Ya se conocen'}: ${d.va}-${d.vb}`)
}
/** Lo que se juegan en la liga: crece según avanza la temporada. */
function enJuego(a: string, b: string, t?: Tabla): ParteCruce {
  const [x, y] = [a, b].map((id) => t?.orden.indexOf(id) ?? -1).sort((m, n) => m - n) as [number, number], avance = t?.avance ?? 0
  const de = (peso: number, txt: string): ParteCruce => parte('En juego', M.enJuego, peso * avance, txt)
  if (!t || x < 0 || avance < 0.2) return de(0, t ? 'La liga acaba de empezar' : 'Sin clasificación de por medio')
  if (y <= 1) return de(1.25, 'Primero contra segundo')
  if (y <= 3) return de(0.9, 'Pelean por la cabeza')
  if (x >= t.orden.length - 4) return de(0.8, 'Pelean por no descender')
  if (x === 0) return de(0.55, 'Uno de ellos es líder')
  return y - x <= 2 ? de(0.45, 'Van casi iguales en la tabla') : de(0.15, 'Poco en juego en la tabla')
}

export function valorarCruce(c: Ctx, a: string, b: string, tabla?: Tabla): ValorCruce {
  const fa = c.persona(a), fb = c.persona(b), ka = c.m.carreras[a], kb = c.m.carreras[b]
  if (!fa || !fb || !ka || !kb) return { a, b, total: 0, partes: [] }
  const x: Lado = { f: fa, k: ka }, y: Lado = { f: fb, k: kb }
  const partes = [nombres(x, y), palmares(c, x, y), igualdad(x, y), nivel(x, y), historia(c, duelo(c.m, a, b)), enJuego(a, b, tabla), estilos(x, y)]
  return { a, b, total: partes.reduce((s, p) => s + p.v, 0), partes }
}

/** Lo que tira una jornada: la media de sus cruces y, sobre todo, el mejor. Se compara con lo normal en esa liga. */
export interface Cartel { interes: number; taquilla: number; visitas: number[] }
const media = (l: readonly number[]): number => l.reduce((s, x) => s + x, 0) / l.length
const conEstrella = (l: readonly number[], mejor: number): number => media(l) * 0.6 + mejor * 0.4
/** Interés de todos los cruces posibles de una liga, de menos a más, sin contar lo que se juegan. */
function posibles(c: Ctx, ids: readonly string[]): number[] {
  return ids.flatMap((a, i) => ids.slice(i + 1).map((b) => valorarCruce(c, a, b).total)).sort((x, y) => x - y)
}
export function valorarJornada(c: Ctx, cruces: readonly (readonly [string, string] | null)[], tabla: Tabla): Cartel {
  const totales = cruces.map((x) => (x ? valorarCruce(c, x[0], x[1], tabla).total : null)), hay = totales.filter((x) => x !== null), todos = posibles(c, tabla.orden)
  if (!hay.length || !todos.length) return { interes: 0, taquilla: 1, visitas: [] }
  // el mejor de una jornada cualquiera suele estar en el quinto más alto
  const interes = conEstrella(hay, Math.max(...hay)), normal = conEstrella(todos, todos[Math.floor(todos.length * 0.83)]!), medio = media(todos)
  return {
    interes: Math.round(interes), taquilla: lim(1 + (interes - normal) * P.cruces.taquilla, 0.85, 1.2),
    visitas: totales.map((x) => (x === null ? 1 : lim(1 + (x - medio) * P.cruces.visitas, 0.7, 1.5))),
  }
}

/** Duelos con más historia del mundo, para proponer revanchas. */
export function grandesRivalidades(c: Ctx, n = 12): { a: string; b: string; riv: number; va: number; vb: number; tipo?: string; txt: string }[] {
  return Object.values(c.m.duelos).filter((d) => d.riv >= 25 && !c.m.carreras[d.a]?.retiro && !c.m.carreras[d.b]?.retiro).sort((x, y) => y.riv - x.riv).slice(0, n)
    .map((d) => ({ a: d.a, b: d.b, riv: d.riv, va: d.va, vb: d.vb, tipo: d.tipo, txt: `${nombreDe(c, d.a)} ${d.va}-${d.vb} ${nombreDe(c, d.b)}` }))
}
