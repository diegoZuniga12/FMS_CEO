import { doReset } from '../../juego/nucleo/partida.js'
import { estado } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import Confirmar from '../ventanas/Confirmar.vue'
import ModoDesarrollador from './ModoDesarrollador.vue'
import NuevoFreestyler from './NuevoFreestyler.vue'

/** No tiene botón: se abre desde la consola del navegador con `openDev()`, con una partida abierta. */
export function openDev(): void {
  if (estado().company) abrirVentana(ModoDesarrollador)
}

export function devNewFreestyler(): void {
  abrirVentana(NuevoFreestyler)
}

export function devConfirmReset(): void {
  abrirVentana(Confirmar, {
    titulo: 'Reiniciar juego desde 0', boton: 'Reiniciar todo', volver: 'Volver', aceptar: doReset, cancelar: openDev,
    antes: 'Se borra todo: empresa, temporadas, freestylers (con sus nombres y fotos) y logos. Vuelves a la pantalla de nueva partida.',
  })
}
