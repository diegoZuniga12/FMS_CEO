import type { Component } from 'vue'
import { closeModal, render, themeEl } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'
import { montar, vaciar } from '../../vue/montaje'

/** Jornada o torneo que se está viendo a pantalla completa. Se guarda en la sesión para volver a él al refrescar. */
export interface Espectaculo {
  kind: 'fms' | 'ko'
  key: string
  /** Jornada. */
  j?: number
  /** Jornadas: intro, done (resultados) o mvp. Torneos: reveal (sorteo), choose, play o done. */
  phase: string
  /** Se está volviendo a ver una jornada antigua. */
  replay?: boolean
  /** Batalla por la que va. */
  bn?: number
}

const MITAD = 0.5

let actual: Espectaculo | null = null
let abiertos = 0

export const espectaculo = (): Espectaculo | null => actual

/** Cuánto dura cada paso: con el botón X2, la mitad. */
export const ritmo = (): number => (estado().ui.x2 ? MITAD : 1)

export function empezarEspectaculo(nuevo: Espectaculo): void {
  actual = nuevo
}

export function anotar(cambios: Partial<Espectaculo>): void {
  if (actual) actual = { ...actual, ...cambios }
}

/** Caja a pantalla completa, por encima de todo. Se crea la primera vez. */
export function capa(id: string): HTMLElement {
  const hecha = document.getElementById(id)
  if (hecha) return hecha
  const nueva = document.createElement('div')
  nueva.id = id
  document.body.appendChild(nueva)
  return nueva
}

export function montarCapa(id: string, componente: Component, props: Record<string, unknown>, tema?: string): void {
  const raiz = capa(id)
  if (tema) themeEl(raiz, tema)
  montar(raiz, componente, props, String(++abiertos))
}

export const vaciarCapa = (id: string): void => vaciar(capa(id))

export function cerrarEspectaculo(): void {
  actual = null
  vaciarCapa('rbShow')
  render()
}

/** Botón «Seguir» de las ventanas que salen entre un espectáculo y otro. */
export function seguir(): void {
  closeModal()
  render()
}
