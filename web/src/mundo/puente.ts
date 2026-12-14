import { INTL } from '../juego/datos/constantes.js'
import { colocarSponsor, fxOn, leagueSponsors, ofertaDeMarca, spFx, sponsorSlotLimit, spPool } from '../juego/economia/patrocinadores.js'
import { state } from '../juego/nucleo/estado.js'
import { isPandemic } from '../juego/nucleo/partida.js'
import { computeStandings, nJ } from '../juego/simulacion/ligas.js'
import type { Tabla } from './cruces'
import type { Fms, MarcaFms } from './tipos'
import type { LigaMotor, TemporadaMotor } from './resultados'

/** La otra mitad del puente: lo que el mundo puede preguntar a las ligas y lo que les puede pedir. */
interface Firma { id: string; name: string; cat: string; bg: string; fg: string; amount: number }
const cartera = state as unknown as { company: { sponsorPool?: Firma[] } }

function marcaFms(x: Firma | null, clave: string): MarcaFms | null {
  if (!x) return null
  const fx = spFx(x) as { txt: string } | null
  return { id: x.id, nombre: x.name, sector: x.cat, bg: x.bg, fg: x.fg, monto: x.amount, efecto: fx?.txt ?? '', activo: fxOn(x, clave) as boolean }
}
const suma = (x: Record<string, number> = {}): number => Object.values(x).reduce((a, n) => a + n, 0)
export const gastoFichajes = (L: LigaMotor): number => suma(L.contracts) + suma(L.spkCosts) + suma(L.jdCosts) + (L.djCost ?? 0) + suma(L.epFees)

/** Cómo va la liga ahora mismo, para saber qué se juega cada cruce. */
export const tablaDe = (L: Pick<LigaMotor, 'key' | 'played'>): Tabla => ({ orden: (computeStandings(L) as { id: string }[]).map((x) => x.id), avance: (L.played ?? 0) / Math.max(1, nJ(L.key) - 1) })

export function puente(s: TemporadaMotor): Fms {
  return {
    pretemporada: s.phase === 'pre', pandemia: isPandemic() as boolean, huecos: sponsorSlotLimit() as number,
    marcas: (clave) => (clave === INTL.key ? [] : (leagueSponsors(clave) as (Firma | null)[]).map((x) => marcaFms(x, clave))),
    ofertas: (clave) => (clave === INTL.key ? [] : (spPool(clave) as Firma[]).map((x) => marcaFms(x, clave)!)),
    pedirOferta: (marca) => marcaFms(ofertaDeMarca(marca) as Firma | null, ''),
    quitarOferta: (marca) => { const { company } = cartera; company.sponsorPool = (company.sponsorPool ?? []).filter((x) => x.name !== marca) },
    colocar: (clave, hueco, id) => colocarSponsor(clave, hueco, id),
    hype: (clave) => s.leagues[clave]?.hype ?? null,
    dinero: (clave) => {
      if (clave === INTL.key) return { entradas: s.intl.income ?? 0, fichajes: 0 }
      const L = s.leagues[clave]
      return { entradas: Math.round(L?.income ?? 0), fichajes: L ? Math.round(gastoFichajes(L)) : 0 }
    },
  }
}
