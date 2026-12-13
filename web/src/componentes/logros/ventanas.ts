import type { Logro } from '../../tipos'
import { abrirVentana } from '../../vue/ventanas'
import { montarCapa, vaciarCapa } from '../shows/espectaculo'
import AvisoLogro from './AvisoLogro.vue'
import Logros from './Logros.vue'

/** `volver`: a dónde ir con el botón «‹ Ajustes», si se viene de ahí. */
export function openAchievements(volver?: () => void): void {
  abrirVentana(Logros, { volver }, { clase: 'achm' })
}

const CAPA = 'avisoLogro'
let cola: Logro[] = []

function avisar(): void {
  const [logro] = cola
  if (!logro) vaciarCapa(CAPA)
  else montarCapa(CAPA, AvisoLogro, { logro, alAcabar: () => { cola = cola.slice(1); avisar() } })
}

/** Avisa de un logro conseguido. Si hay varios, salen de uno en uno. */
export function achPopup(logro: Logro): void {
  cola = [...cola, logro]
  if (cola.length === 1) avisar()
}
