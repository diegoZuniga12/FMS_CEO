import type { Batalla, Eliminatoria } from '../../../tipos'

/**
 * Dibujo del cuadro de un torneo. Cada hueco se llama «columna:lado:puesto»: o (octavos), q (cuartos) y
 * s (semifinales), a la izquierda (L) o a la derecha (R). En el centro: fA y fB (final), tA y tB
 * (tercer puesto) y c (campeón).
 */
export type Hueco = string

const CAJA = { ancho: 128, alto: 36, separacion: 18 }
const PASO = CAJA.ancho + CAJA.separacion
export const ALTO = 470

const CENTRO: Record<string, number> = { c: 96, fA: 196, fB: 242, tA: 352, tB: 398 }
const COLUMNA: Record<string, [L: number, R: number]> = { o: [0, 6], q: [1, 5], s: [2, 4] }
const ETIQUETAS = ['Octavos', 'Cuartos', 'Semis', 'Final', 'Semis', 'Cuartos', 'Octavos']
const MARGEN_ETIQUETA = 8

// con ocho participantes no hay octavos: todo se corre una columna a la izquierda
const x = (columna: number, ocho: boolean): number => (ocho ? columna - 1 : columna) * PASO

const media = (a: number, b: number): number => (a + b) / 2
const yOctavos = (i: number): number => 56 + i * 44 + Math.floor(i / 2) * 12
const yCuartos = (i: number): number => media(yOctavos(2 * i), yOctavos(2 * i + 1))
const ySemis = (i: number): number => media(yCuartos(2 * i), yCuartos(2 * i + 1))
const ALTURA: Record<string, (i: number) => number> = { o: yOctavos, q: yCuartos, s: ySemis }

export const anchoCuadro = (ocho: boolean): number => (ocho ? 5 : 7) * PASO - CAJA.separacion

export function posicion(hueco: Hueco, ocho: boolean): { x: number; y: number } {
  const [columna = '', lado, puesto] = hueco.split(':')
  if (columna in CENTRO) return { x: x(3, ocho), y: CENTRO[columna]! }
  return { x: x(COLUMNA[columna]![lado === 'L' ? 0 : 1], ocho), y: ALTURA[columna]!(Number(puesto)) }
}

/** Hueco del que sale el participante número i del sorteo. */
export function salida(i: number, ocho: boolean): Hueco {
  const mitad = ocho ? 4 : 8
  return `${ocho ? 'q' : 'o'}:${i < mitad ? 'L' : 'R'}:${i % mitad}`
}

/** Líneas que unen cada cruce con el siguiente. */
export function lineas(ocho: boolean): string {
  const medio = CAJA.alto / 2
  const codo = (x1: number, y1: number, x2: number, y2: number): string => `M${x1} ${y1 + medio}H${media(x1, x2)}V${y2 + medio}H${x2}`
  const fin = (columna: number): number => x(columna, ocho) + CAJA.ancho
  const ronda = (desde: number, cruces: number, yDe: (i: number) => number, yA: (i: number) => number): string =>
    Array.from({ length: cruces }, (_, i) => [
      codo(fin(desde), yDe(2 * i), x(desde + 1, ocho), yA(i)),
      codo(fin(desde), yDe(2 * i + 1), x(desde + 1, ocho), yA(i)),
      codo(x(6 - desde, ocho), yDe(2 * i), fin(5 - desde), yA(i)),
      codo(x(6 - desde, ocho), yDe(2 * i + 1), fin(5 - desde), yA(i)),
    ].join('')).join('')
  const semis = [0, 1]
  return [
    ocho ? '' : ronda(0, 4, yOctavos, yCuartos),
    ronda(1, 2, yCuartos, ySemis),
    ...semis.map((i) => codo(fin(2), ySemis(i), x(3, ocho), CENTRO.fA!)),
    ...semis.map((i) => codo(x(4, ocho), ySemis(i), fin(3), CENTRO.fB!)),
  ].join('')
}

export interface Rotulo { texto: string; x: number; y: number; oro?: boolean }

export function rotulos(ocho: boolean, campeon: string): Rotulo[] {
  const centro = (columna: number): number => x(columna, ocho) + CAJA.ancho / 2
  const columnas = ETIQUETAS.map((texto, c) => ({ texto, x: centro(c), y: 24 }))
  return [
    ...(ocho ? columnas.slice(1, -1) : columnas),
    { texto: campeon, x: centro(3), y: CENTRO.c! - MARGEN_ETIQUETA, oro: true },
    { texto: '3er puesto', x: centro(3), y: CENTRO.tA! - MARGEN_ETIQUETA },
  ]
}

/** Un combate del cuadro: en qué huecos está cada uno y a cuál pasa. */
export interface Combate {
  m: Batalla
  a: Hueco
  b: Hueco
  titulo: string
  gana?: Hueco
  pierde?: Hueco
}

const NOMBRE_RONDA: Record<string, string> = { o: 'Octavos · combate', q: 'Cuartos · combate', s: 'Semifinal' }

/** Todos los combates en el orden en que se enseñan. */
export function combates({ bracket }: Eliminatoria, ocho: boolean): Combate[] {
  const { rounds, third } = bracket!
  const columnas = ocho ? ['q', 's'] : ['o', 'q', 's']
  const previas = columnas.flatMap((columna, r) => rounds[r]!.map((m, i, ronda): Combate => {
    const mitad = ronda.length / 2
    const lado = i < mitad ? 'L' : 'R'
    const puesto = i % mitad
    const semi = columna === 's'
    return {
      m,
      a: `${columna}:${lado}:${2 * puesto}`,
      b: `${columna}:${lado}:${2 * puesto + 1}`,
      titulo: `${NOMBRE_RONDA[columna]} ${i + 1}/${ronda.length}`,
      gana: semi ? (lado === 'L' ? 'fA' : 'fB') : `${columnas[r + 1]}:${lado}:${puesto}`,
      pierde: semi ? (lado === 'L' ? 'tA' : 'tB') : undefined,
    }
  }))
  return [
    ...previas,
    { m: third, a: 'tA', b: 'tB', titulo: 'Tercer y cuarto puesto' },
    { m: rounds.at(-1)![0]!, a: 'fA', b: 'fB', titulo: '🔥 Gran final', gana: 'c' },
  ]
}

export const huecoGanador = ({ m, a, b }: Combate): Hueco => (m.result!.winner === m.a ? a : b)

export interface Colocado { id: string; hueco: Hueco; clases: string[] }

/** El cuadro ya jugado: dónde ha estado cada uno y cómo acabó ahí. */
export function cuadroFinal(ev: Eliminatoria & { order: string[] }, ocho: boolean): Colocado[] {
  const lista = combates(ev, ocho)
  const clases = (id: string, hueco: Hueco): string[] => {
    if (hueco === 'c') return ['champ']
    const { result } = lista.find((c) => c.a === hueco || c.b === hueco)!.m
    if (result!.loser === id) return ['lost']
    return hueco === 'tA' || hueco === 'tB' ? ['bronze'] : []
  }
  const colocar = (id: string, hueco: Hueco): Colocado => ({ id, hueco, clases: clases(id, hueco) })
  return [
    ...ev.order.map((id, i) => colocar(id, salida(i, ocho))),
    ...lista.flatMap(({ m, gana, pierde }) => [
      ...(gana ? [colocar(m.result!.winner, gana)] : []),
      ...(pierde ? [colocar(m.result!.loser!, pierde)] : []),
    ]),
  ]
}
