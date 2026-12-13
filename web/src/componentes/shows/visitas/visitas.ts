import { MFU } from '../../../juego/competiciones/under.js'
import { INTL } from '../../../juego/datos/constantes.js'
import { fmtDay } from '../../../juego/nucleo/fechas.js'
import { logoUnder } from '../../comunes/logo-under'
import { advance } from '../../../pantallas/nucleo/avanzar.js'
import { openChamp } from '../../redes/ventanas'
import { temporada } from '../../../vue/juego'
import { abrirVentana } from '../../../vue/ventanas'
import { seguir } from '../espectaculo'
import VisitasTorneo from './VisitasTorneo.vue'

const RONDAS = ['Octavos de final', 'Cuartos de final', 'Semifinales']

/** Visitas de todas las batallas del Internacional, tras la celebración. */
export function showIntlViews(): void {
  const { year, intl } = temporada()
  if (!intl?.bracket) return
  const { rounds, third } = intl.bracket
  const rondas = [
    ...rounds.slice(0, -1).map((batallas, i) => ({ nombre: RONDAS[i] ?? 'Ronda', batallas })),
    { nombre: '3er y 4º puesto', batallas: [third] },
    { nombre: 'Final', batallas: rounds.at(-1)!.slice(0, 1) },
  ]
  const alSeguir = (): void => {
    seguir()
    const tuit = temporada().intl.champTw as { shown?: boolean } | undefined
    if (tuit && !tuit.shown) setTimeout(() => openChamp(INTL.key), 80)
  }
  abrirVentana(VisitasTorneo, { clave: INTL.key, titulo: `${INTL.name} ${year} · visitas`, rondas, conDinero: true, alSeguir }, { clase: 'wide', tema: INTL.key })
}

/** Juega el día de las batallas sueltas de MFU y las enseña. */
export function openMFU(dia: number): void {
  const s = temporada()
  const ev = s.under?.find((e) => e.key === MFU.key && e.day === dia)
  if (!ev) return
  ev.presented = true
  advance('day')
  if (!ev.played) return
  abrirVentana(VisitasTorneo, {
    clave: MFU.key,
    titulo: `${MFU.name} #${ev.n} · ${fmtDay(s.year, dia)}`,
    logo: logoUnder(MFU.key) || undefined,
    nota: '5 batallas sueltas. Cada ganador se lleva +3 de hype.',
    rondas: [{ batallas: ev.battles ?? [] }],
    alSeguir: seguir,
  }, { clase: 'wide', tema: MFU.key })
}
