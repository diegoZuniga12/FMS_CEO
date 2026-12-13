import {
  faBullhorn, faBullseye, faCalendarDays, faChartLine, faClockRotateLeft, faCoins, faFireFlameCurved, faHandshake, faInbox, faLightbulb, faMicrophone, faNewspaper, faRankingStar, faSliders, faTrophy, faUserGroup,
} from '@fortawesome/free-solid-svg-icons'
import type { Icono } from './mapa'

/** De qué trata un apartado: el color de su icono dice si es de dinero, de competir, de gente o de medios. */
export type Tono = 'dinero' | 'competir' | 'gente' | 'medios' | 'gestion'
export interface Marca { icono: Icono; tono: Tono }

// gana la primera regla que encaje con el título
const REGLAS: readonly [RegExp, Icono, Tono][] = [
  [/patrocin|marcas|tratos|sobre la mesa/i, [faHandshake], 'dinero'],
  [/cuentas|préstamo|mes a mes|caja|entra en|sale en/i, [faCoins], 'dinero'],
  [/campañ|canales|conocida|interés/i, [faBullhorn], 'medios'],
  [/noticias|se dice|movimientos|medios/i, [faNewspaper], 'medios'],
  [/próxim|calendario|después|jornadas/i, [faCalendarDays], 'competir'],
  [/clasificación|clasificados|compite|grandes|ranking|mejores|número|puntos|acabaran/i, [faRankingStar], 'competir'],
  [/ganado|fama|récord|goat|campeon|títulos|palmarés|tus ligas|ligas y/i, [faTrophy], 'competir'],
  [/se cruza|rivalidad|batallas/i, [faFireFlameCurved], 'competir'],
  [/talento|gente|plantilla|trabajo|informes|departamento|representa|equipo propone|organizaciones|fichar|elegir|cómo llega|atributos|jurado|dj|host/i, [faUserGroup], 'gente'],
  [/objetivo/i, [faBullseye], 'gestion'],
  [/propone|por qué/i, [faLightbulb], 'gestion'],
  [/estilo/i, [faMicrophone], 'gente'],
  [/reglas/i, [faSliders], 'gestion'],
  [/historia|año a año|momentos|ediciones|archivo/i, [faClockRotateLeft], 'gestion'],
  [/en marcha|bandeja/i, [faInbox], 'gestion'],
  [/.*/, [faChartLine], 'gestion'],
]

export function marcaDe(titulo: string): Marca {
  const [, icono, tono] = REGLAS.find(([re]) => re.test(titulo))!
  return { icono, tono }
}
