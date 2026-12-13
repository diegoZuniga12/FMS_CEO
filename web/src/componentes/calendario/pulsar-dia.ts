import { fuByDay, fuDef } from '../../juego/competiciones/ascenso.js'
import { rbByDay, rbdef } from '../../juego/competiciones/red-bull.js'
import { udef, underByDay } from '../../juego/competiciones/under.js'
import { INTL } from '../../juego/datos/constantes.js'
import { eventsByDay } from '../../juego/simulacion/calendario.js'
import { cambiarFecha, quitarUnder } from '../../juego/simulacion/fechas-a-mano.js'
import { fuShowModal, showUnder } from '../ascenso/ventanas'
import { goto, toast } from '../../pantallas/nucleo/interfaz.js'
import { estado, temporada } from '../../vue/juego'
import type { EventoFms, PorDia } from './calendario'

const ocupado = (nombre: string): void => toast(`Ese día ${nombre}. No puedes poner una fecha ahí.`)

function pulsarUnderDeLiga(liga: string, enPretemporada: boolean): void {
  if (enPretemporada) quitarUnder(liga)
  else if (temporada().leagues[liga]!.fu?.played) fuShowModal(liga)
  else toast(`Ese día se juega la ${fuDef(liga).name}.`)
}

function verEvento({ key, j }: EventoFms): void {
  if (key === INTL.key) return goto('intl')
  estado().ui[`jnav_${key}`] = j! - 1
  goto('league', { key })
}

/** Tocar un día: en pretemporada pone o quita fechas; con la temporada en marcha abre lo que se juega. */
export function pulsarDia(dia: number): void {
  const s = temporada()
  const pre = s.phase === 'pre'
  const fms = (eventsByDay(s) as PorDia<EventoFms>)[dia]
  const redBull = (rbByDay(s) as PorDia<{ key: string }>)[dia]
  const under = (underByDay(s) as PorDia<{ key: string }>)[dia]
  const underDeLiga = (fuByDay(s) as PorDia<string>)[dia]

  if (redBull) return pre ? ocupado(`es la ${rbdef(redBull.key)!.name}`) : goto('redbull', { key: redBull.key })
  if (under) return pre && !fms ? ocupado(`se juega la ${udef(under.key)!.name}`) : showUnder(under.key, dia)
  if (underDeLiga) return pulsarUnderDeLiga(underDeLiga, pre)
  if (pre) return cambiarFecha(dia)
  if (fms) verEvento(fms)
}
