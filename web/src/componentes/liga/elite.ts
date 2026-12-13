import { INTL } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { computeStandings, lgSize, nJ } from '../../juego/simulacion/ligas.js'
import { puertasElite, type Puerta } from '../../mundo/ligas'
import { nombreDe } from '../../mundo/nucleo'
import type { Ctx } from '../../mundo/tipos'
import type { Temporada } from '../../tipos'

/** En qué punto está World Series o el Internacional, contado igual en todas las pantallas. */
export interface EstadoElite { puerta: Puerta; chip: string; tono: 'pending' | 'ready' | 'live' | 'done'; linea: string; detalle: string }
type Momento = Omit<EstadoElite, 'puerta' | 'detalle'>

function momentoIntl(s: Temporada): Momento {
  const { intl } = s, lugar = intl.sede ? `en ${intl.sede}` : 'sin sede elegida'
  if (intl.played) return { chip: 'Finalizado', tono: 'done', linea: `Campeón: ${fname(intl.champion)}` }
  if (s.phase === 'pre') return { chip: 'Activo', tono: 'live', linea: `16 plazas, ${lugar}` }
  return { chip: 'En camino', tono: 'live', linea: intl.date == null ? `Se celebra ${lugar}` : `${fmtDay(s.year, intl.date)}, ${lugar}` }
}
function momentoLiga(s: Temporada, clave: string): Momento {
  const L = s.leagues[clave]!
  if (s.phase === 'pre') { const n: number = lgSize(clave, s), hay = L.competitors.length; return { chip: `${hay}/${n}`, tono: hay === n ? 'done' : 'pending', linea: hay === n ? 'Plantilla completa' : `Faltan ${n - hay} por fichar` } }
  const primero = computeStandings(L)[0]
  const nombre = primero?.pj ? fname(primero.id) : ''
  if (L.finished) return { chip: 'Finalizada', tono: 'done', linea: `Campeón: ${nombre}` }
  return { chip: `J${L.played}/${nJ(clave)}`, tono: 'live', linea: `${nombre ? `Lidera ${nombre}. ` : ''}Próxima, ${fmtDay(s.year, L.dates[L.played])}` }
}
function cerrada(s: Temporada, p: Puerta): Momento {
  if (!p.abierta) return { chip: 'Bloqueada', tono: 'pending', linea: `Necesitas ${p.de} ${p.que}. Tienes ${p.hay}.` }
  return { chip: 'Disponible', tono: 'ready', linea: s.phase === 'pre' ? 'Ya puedes organizarla. Actívala en Inicio.' : 'Podrás activarla la próxima pretemporada.' }
}
export function estadosElite(c: Ctx, s: Temporada): EstadoElite[] {
  return puertasElite(c).map((puerta) => {
    const m = !puerta.activa ? cerrada(s, puerta) : puerta.clave === INTL.key ? momentoIntl(s) : momentoLiga(s, puerta.clave)
    const ultimo = puerta.k?.hist.at(-1)
    return { puerta, ...m, detalle: ultimo?.camp && ultimo.a < s.year ? `Corona vigente: ${nombreDe(c, ultimo.camp)} (${ultimo.a})` : puerta.txt }
  })
}
