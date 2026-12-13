import type { Component } from 'vue'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { Ctx, Resultado } from '../../mundo/tipos'
import { hacer } from '../../vue/mundo'
import { abrirVentana } from '../../vue/ventanas'
import Confirmar from '../ventanas/Confirmar.vue'
import Campana from './Campana.vue'
import Negociar from './Negociar.vue'
import Prestamo from './Prestamo.vue'
import Programas from './Programas.vue'
import Tratos from './Tratos.vue'

const abrir = (que: Component, datos: Record<string, unknown>, tam = ''): void => abrirVentana(que, datos, { clase: `mu ${tam}`.trim() })

/** Ventanas de la compañía: cada una prepara una decisión y enseña qué puede pasar antes de tomarla. */
export const negociar = (id: string): void => abrir(Negociar, { id }, 'media')
export const verProgramas = (id: string): void => abrir(Programas, { id }, 'media')
export const nuevaCampana = (evento = ''): void => abrir(Campana, { evento }, 'media')
export const verTratos = (id: string): void => abrir(Tratos, { id })
export const pedirDinero = (): void => abrir(Prestamo, {}, 'chica')

/** Para lo que no tiene vuelta atrás. */
export function confirmar(d: { titulo: string; antes: string; boton: string }, accion: (c: Ctx) => Resultado): void {
  abrirVentana(Confirmar, { ...d, aceptar: () => { closeModal(); hacer(accion) } })
}
