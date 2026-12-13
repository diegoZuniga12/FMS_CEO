import { papoCanPay, uqClose, uqFine, uqPapo } from '../../juego/eventos/unicos.js'
import { jinchoBail, jinchoCanPay, ortizExtra, uqJincho, uqJoaqui, uqOrtiz, uqTension, waNext } from '../../juego/eventos/whatsapp.js'
import { fname } from '../../juego/nucleo/estado.js'
import { dineroCorto } from '../../vue/dinero'
import { isSandbox } from '../../juego/nucleo/partida.js'
import type { EventoUnico } from '../../tipos'
import { empresa, temporada } from '../../vue/juego'
import type { Boton } from '../comunes/boton'
import { showReplace } from './ventanas'

const SIN_DINERO = 'No te llega'

function multar(ev: EventoUnico): Boton[] {
  const parte = ev.type === 'navas' ? 0.1 : 0.05
  const sueldo = temporada().leagues[ev.key]!.contracts[ev.fid!] ?? 0
  return [
    { texto: 'No multar', accion: () => uqFine(ev.id, false) },
    { texto: `Multar · ${Math.round(parte * 100)}% (${dineroCorto(Math.round(sueldo * parte))})`, tipo: 'danger', accion: () => uqFine(ev.id, true) },
  ]
}

/** Qué se puede contestar a cada tipo de mensaje. */
const RESPUESTAS: Record<string, (ev: EventoUnico) => Boton[]> = {
  fight: multar,
  navas: multar,
  spfor: multar,
  papo: (ev) => {
    const llega = !!papoCanPay(temporada(), ev)
    return [
      { texto: 'No pagar', tipo: 'danger', accion: () => uqPapo(ev.id, false) },
      { texto: llega ? `Pagar ${dineroCorto(ev.newSal ?? 0)}` : SIN_DINERO, tipo: 'primary', bloqueado: !llega, accion: () => uqPapo(ev.id, true) },
    ]
  },
  ortiz: (ev) => {
    const extra = ortizExtra(temporada(), ev) as number
    const llega = isSandbox() || empresa().money >= extra
    return [
      { texto: 'No subir', accion: () => uqOrtiz(ev.id, false) },
      { texto: llega ? `Subir +${dineroCorto(extra)}` : SIN_DINERO, tipo: 'primary', bloqueado: !llega, accion: () => uqOrtiz(ev.id, true) },
    ]
  },
  jincho: (ev) => {
    const llega = !!jinchoCanPay(temporada(), ev)
    return [
      { texto: 'Sustituirlo', tipo: 'danger', accion: () => uqJincho(ev.id, false) },
      { texto: llega ? `Pagar fianza · ${dineroCorto(jinchoBail(temporada(), ev))}` : SIN_DINERO, tipo: 'primary', bloqueado: !llega, accion: () => uqJincho(ev.id, true) },
    ]
  },
  joaqui: (ev) => [
    { texto: 'Ignorar', accion: () => uqJoaqui(ev.id, 'ignore') },
    { texto: `Sustituir a ${fname(ev.rival)}`, tipo: 'primary', accion: () => uqJoaqui(ev.id, 'swap') },
  ],
  tension: (ev) => [
    { texto: 'Ignorarlo', accion: () => uqTension(ev.id, 'ignore') },
    { texto: `Me quedo con ${fname(ev.rival)}`, accion: () => uqTension(ev.id, 'other') },
    { texto: 'Me quedo contigo', tipo: 'primary', accion: () => uqTension(ev.id, 'me') },
  ],
}

/** Ya se ha contestado: se lee el siguiente chat o se cierra. */
function despedida(ev: EventoUnico): Boton {
  const cerrar = (): void => uqClose(ev.id)
  if ((ev.ci ?? 0) < ev.chats!.length - 1) return { texto: 'Continuar', tipo: 'primary', accion: () => waNext(ev.id) }
  if (ev.type === 'refuse' && ev.ascRep) return { texto: `Entra ${fname(ev.ascRep)}`, tipo: 'primary', accion: cerrar }
  if (ev.after !== 'replace') return { texto: 'Continuar', tipo: 'primary', accion: cerrar }
  return { texto: 'Buscar sustituto', tipo: 'primary', accion: () => { cerrar(); showReplace(ev.key) } }
}

export function responder(ev: EventoUnico): Boton[] {
  if (ev.stage === 'done') return [despedida(ev)]
  return RESPUESTAS[ev.type]?.(ev) ?? [{ texto: 'Continuar', tipo: 'primary', accion: () => uqClose(ev.id) }]
}
