import { ascGainRows, ascOf } from '../../../juego/competiciones/ascenso.js'
import { showEv } from '../../../juego/competiciones/cuadros.js'
import { RB_INT } from '../../../juego/competiciones/red-bull.js'
import { INTL, ldef, LEAGUE_THEME, LOGOS, RB_LOGO } from '../../../juego/datos/constantes.js'
import { fname } from '../../../juego/nucleo/estado.js'
import { computeStandings } from '../../../juego/simulacion/ligas.js'
import { showAscGain } from '../../ascenso/ventanas'
import { render } from '../../../pantallas/nucleo/interfaz.js'
import { openChamp } from '../../redes/ventanas'
import type { Puesto } from '../../../tipos'
import { freestyler, temporada } from '../../../vue/juego'
import { montarCapa, vaciarCapa } from '../espectaculo'
import { showIntlViews } from '../visitas/visitas'
import Celebracion from './Celebracion.vue'

export interface DatosCelebracion {
  id: string
  estilo: 'fms' | 'gold' | 'rb'
  logo: string
  antetitulo: string
  icono: string
  titulo: string
  detalle: string
  /** Del confeti; el primero también tiñe el fondo. */
  colores: string[]
}

const logos = LOGOS as Record<string, string>
const ROJO = { red: '#e2101f', bright: '#ff2436' }

function celebrar(datos: DatosCelebracion, despues?: () => void): void {
  if (!freestyler(datos.id)) return
  const { classList } = document.documentElement
  classList.add('cel-open')
  const alCerrar = (): void => {
    vaciarCapa('celeb')
    classList.remove('cel-open')
    render()
    if (despues) setTimeout(despues, 60)
  }
  montarCapa('celeb', Celebracion, { datos, alCerrar })
}

export function celebrarLiga(clave: string): void {
  const { year, leagues } = temporada()
  const L = leagues[clave]!
  const { name, badge } = ldef(clave)!
  const id = L.finalStandings![0]!
  const { pts = 0, v = 0, vr = 0 } = (computeStandings(L) as Puesto[]).find((p) => p.id === id) ?? {}
  const mvps = Object.values(L.mvps ?? {}).filter((m) => m?.id === id).length
  const { red, bright } = (LEAGUE_THEME as Record<string, typeof ROJO>)[clave] ?? ROJO
  const tuit = L.champTw as { shown?: boolean } | undefined
  celebrar({
    id, estilo: 'fms', logo: logos[clave]!, icono: '💍',
    antetitulo: `${name} · Temporada ${year}`,
    titulo: `Campeón de ${name}`,
    detalle: `${pts} puntos · ${v + vr} victorias${mvps ? ` · ${mvps} MVP${mvps > 1 ? 's' : ''}` : ''}`,
    colores: [red, bright, '#ffffff', badge],
  }, tuit && !tuit.shown ? () => openChamp(clave) : undefined)
}

export function celebrarInternacional(clave: string): void {
  const s = temporada()
  const { champion: id, runnerUp, sede } = showEv(s, clave)
  const detalle = `Ganó la final a ${fname(runnerUp)}`
  if (clave === INTL.key) {
    celebrar({
      id, detalle, estilo: 'gold', logo: logos.fms_internacional!, icono: '🏆',
      antetitulo: `${INTL.name} ${s.year}${sede ? ` · ${sede}` : ''}`,
      titulo: 'Campeón Internacional',
      colores: ['#D4AF37', '#EFCB5E', '#fff3c4', '#8A6E1F'],
    }, showIntlViews)
    return
  }
  const conPuntos = ascOf(s).mode === 'rank' && ascGainRows(s, s.rb.inter).length
  celebrar({
    id, detalle, estilo: 'rb', logo: RB_LOGO, icono: '🏆',
    antetitulo: `${RB_INT.name} ${s.year} · ${sede}`,
    titulo: 'Campeón del mundo de Red Bull Batalla',
    colores: ['#DB0A40', '#1B2A6B', '#F5C400', '#ffffff'],
  }, conPuntos ? () => showAscGain(RB_INT.key) : undefined)
}
