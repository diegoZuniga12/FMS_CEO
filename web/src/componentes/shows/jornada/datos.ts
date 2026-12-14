import { poList } from '../../../juego/competiciones/ascenso.js'
import { countedJudges, dScore, jornadaOrder, ROUND_SETS, roundsOf } from '../../../juego/simulacion/batallas-fms.js'
import { hypeOf } from '../../../juego/simulacion/simulacion.js'
import type { Batalla, Freestyler, Liga, VidaOMuerte } from '../../../tipos'
import { freestyler } from '../../../vue/juego'

export const JUECES = [0, 1, 2, 3, 4]

/** Una batalla de la jornada y el hype que junta entre los dos. */
export interface Combate { m: Batalla; hype: number }

/** Las batallas en el orden en que se enseñan: Vida o muerte, exhibiciones y luego de menos a más nivel. */
export function combatesDe(L: Liga, j: number): Combate[] {
  const juntos = (m: Batalla): Combate => ({ m, hype: hypeOf(m.a) + hypeOf(m.b) })
  const deLiga = L.rounds[j]!
  const orden = (L.ord?.[j] ?? jornadaOrder(deLiga)) as [indice: number, hype: number][]
  const especiales = [...(j === 0 ? (poList(L) as VidaOMuerte[]) : []), L.exhib?.[j], L.fexhib?.[j]]
  return [
    ...especiales.flatMap((x) => (x?.m?.result ? [juntos(x.m)] : [])),
    ...orden.map(([i, hype]) => ({ m: deLiga[i]!, hype })).filter(({ m }) => m?.result && !m.recup),
  ]
}

/** Los que han llegado ganando el Vida o muerte: en el cartel no se dice quiénes son, para no estropear la sorpresa. */
function sorpresas(L: Liga): Set<string> {
  return new Set((poList(L) as VidaOMuerte[]).flatMap((x) => (x.done && x.winner && x.winner === x.b ? [x.b] : [])))
}

/** Una batalla tal como sale en el cartel. Sin alguien, todavía no se dice quién es. */
export interface Cartel { a: Freestyler | null; b: Freestyler | null; aviso: 'Vida o muerte' | 'Exhibición' | null; hype: number }

export function cartelDe(L: Liga, combates: Combate[], conSorpresas: boolean): Cartel[] {
  const ocultos = conSorpresas ? sorpresas(L) : new Set<string>()
  const lado = (m: Batalla, id: string): Freestyler | null => (!m.po && ocultos.has(id) ? null : freestyler(id))
  return combates.map(({ m, hype }) => ({
    a: lado(m, m.a),
    b: lado(m, m.b!),
    aviso: m.po ? 'Vida o muerte' : m.ex ? 'Exhibición' : null,
    hype: Math.round(hype),
  }))
}

type Par = [a: number, b: number]

export interface RondaPuntuada {
  nombre: string
  /** Nota máxima, solo en el formato largo. */
  maximo: number | null
  notas: Par[]
  /** Lo que suma al PTB: no cuentan el juez que más puntúa a cada uno ni el que menos. */
  ptb: Par
}

export interface Marcador {
  rondas: RondaPuntuada[]
  /** Por juez. */
  totales: { nota: Par; cuenta: [boolean, boolean] }[]
}

const sumar = (pares: Par[]): Par => pares.reduce<Par>(([a, b], [x, y]) => [a + x, b + y], [0, 0])

/** Las puntuaciones de una batalla, listas para enseñarlas ronda a ronda. */
export function marcadorDe(m: Batalla): Marcador {
  const formato = roundsOf(m) as { n: string; max: number }[]
  const cuentan = [countedJudges(m, 0), countedJudges(m, 1)] as [Set<number>, Set<number>]
  const rondas = formato.map(({ n, max }, r): RondaPuntuada => {
    const notas = JUECES.map((j): Par => [dScore(m, r, 0, j), dScore(m, r, 1, j)])
    return {
      nombre: n,
      maximo: formato === ROUND_SETS.long ? max : null,
      notas,
      ptb: sumar(notas.map(([a, b], j) => [cuentan[0].has(j) ? a : 0, cuentan[1].has(j) ? b : 0])),
    }
  })
  return {
    rondas,
    totales: JUECES.map((j) => ({ nota: sumar(rondas.map((r) => r.notas[j]!)), cuenta: [cuentan[0].has(j), cuentan[1].has(j)] })),
  }
}
