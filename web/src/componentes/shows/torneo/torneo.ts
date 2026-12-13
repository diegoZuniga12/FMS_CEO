import { ascGainRows, ascOf } from '../../../juego/competiciones/ascenso.js'
import { isFU, isUnder, showEv, showName } from '../../../juego/competiciones/cuadros.js'
import { isRB, LOCAL_BONUS, RB_INT, rbEvent } from '../../../juego/competiciones/red-bull.js'
import { cuadroDeOcho, prepararSorteo } from '../../../juego/competiciones/sorteo.js'
import { udef } from '../../../juego/competiciones/under.js'
import { INTL, ldef, LOGOS, RB_LOGO } from '../../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../../juego/datos/imagenes.js'
import { fname } from '../../../juego/nucleo/estado.js'
import { fmtDay } from '../../../juego/nucleo/fechas.js'
import { save } from '../../../juego/nucleo/guardado.js'
import { showAscGain } from '../../ascenso/ventanas'
import { logoUnder } from '../../comunes/logo-under'
import { temporada } from '../../../vue/juego'
import { negrita, type Pieza } from '../../comunes/texto-rico'
import { celebrarInternacional } from '../celebracion/celebraciones'
import { cerrarEspectaculo, empezarEspectaculo, montarCapa } from '../espectaculo'
import Torneo from './Torneo.vue'

export interface DatosTorneo {
  clave: string
  nombre: string
  titulo: string
  subtitulo: string
  logo: string
  /** Los nacidos en la sede son más fuertes. */
  sede: string | null
  ocho: boolean
  esFms: boolean
  fondo?: string
  /** Ya se había jugado antes de refrescar la página: se enseña el cuadro completo. */
  jugado: boolean
  despedida: (campeon: string) => Pieza[]
}

const esInternacional = (clave: string): boolean => clave === INTL.key || clave === RB_INT.key

function logoDe(clave: string): string {
  const logos = LOGOS as Record<string, string>
  if (isFU(clave)) return (EXTRA_IMG as Record<string, string>).fms_under || logos[clave.slice(3)]!
  if (clave === INTL.key) return logos.fms_internacional!
  return (isUnder(clave) && logoUnder(clave)) || RB_LOGO
}

function premio(clave: string): string {
  if (isFU(clave)) return ` y asciende a ${ldef(clave.slice(3))!.name} la temporada que viene`
  if (esInternacional(clave)) return ''
  return isUnder(clave) ? ` (+${udef(clave).hype || 5} de hype)` : ' y va al Internacional'
}

function colorDe(clave: string): string | null {
  if (isFU(clave)) return ldef(clave.slice(3))!.badge
  return isUnder(clave) ? udef(clave).color : null
}

function describir(clave: string, ev: { day?: number; date?: number; sede?: string }, jugado: boolean): DatosTorneo {
  const { year } = temporada()
  const nombre: string = showName(clave)
  const sede = (esInternacional(clave) && ev.sede) || null
  const color = colorDe(clave)
  return {
    clave, nombre, sede, jugado,
    titulo: `${nombre} ${year}`,
    subtitulo: `${fmtDay(year, ev.day ?? ev.date)}${sede ? ` · 📍 ${sede} (locales +${LOCAL_BONUS} de nivel)` : ''} · cruces por sorteo`,
    logo: logoDe(clave),
    ocho: cuadroDeOcho(clave),
    esFms: clave === INTL.key,
    fondo: color ? `background:radial-gradient(ellipse at top, color-mix(in srgb, ${color} 55%, #07070c) 0%, #07070c 62%)` : undefined,
    despedida: (campeon) => ['🏆 ', negrita(fname(campeon)), ` gana la ${nombre}${premio(clave)}.`],
  }
}

/** Después del torneo: celebración de los internacionales o puntos de ascenso del resto. */
function continuar(clave: string): void {
  const s = temporada()
  const { day } = showEv(s, clave)
  const conRanking = ascOf(s).mode === 'rank'
  cerrarEspectaculo()
  if (esInternacional(clave)) celebrarInternacional(clave)
  else if (isUnder(clave) && conRanking) showAscGain(clave, day)
  else if (isRB(clave) && conRanking && ascGainRows(s, rbEvent(s, clave)).length) showAscGain(clave)
}

export function openRBShow(clave: string, jugado = false): void {
  const ev = prepararSorteo(temporada(), clave)
  save()
  empezarEspectaculo({ kind: 'ko', key: clave, phase: 'reveal' })
  montarCapa('rbShow', Torneo, { datos: describir(clave, ev, jugado), alAcabar: () => continuar(clave) }, clave)
}
