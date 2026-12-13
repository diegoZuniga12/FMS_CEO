import type { Component } from 'vue'
import { INTL } from '../../juego/datos/constantes.js'
import { istInit } from '../../juego/staff/internacional.js'
import { themeEl } from '../../pantallas/nucleo/interfaz.js'
import { abrirVentana } from '../../vue/ventanas'
import ElegirDjIntl from './ElegirDjIntl.vue'
import ElegirJuradoIntl from './ElegirJuradoIntl.vue'
import ElegirSpeakersIntl from './ElegirSpeakersIntl.vue'
import StaffInternacional from './StaffInternacional.vue'

/** Ventanas para elegir quién trabaja en el Internacional, con sus colores. No se pueden cerrar sin acabar. */
function abrir(contenido: Component, clase = 'wide'): void {
  abrirVentana(contenido, {}, { clase, bloqueada: true })
  themeEl(document.getElementById('modalRoot'), INTL.key)
}

export function abrirStaffInternacional(): void {
  istInit()
  abrir(StaffInternacional)
}
export const abrirSpeakers = (): void => abrir(ElegirSpeakersIntl)
export const abrirDj = (): void => abrir(ElegirDjIntl)
export const abrirJurado = (): void => abrir(ElegirJuradoIntl, 'uqwide')
