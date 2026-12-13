import type { Component } from 'vue'
import Ventana from '../componentes/ventanas/Ventana.vue'
import { themeEl } from '../pantallas/nucleo/interfaz.js'
import { montar } from './montaje'

const COLORES = ['--red', '--red-bright', '--red-dark']

interface Opciones {
  clase?: string
  /** No se cierra pulsando fuera. */
  bloqueada?: boolean
  /** Competición de la que coge los colores. */
  tema?: string
  /** La página de detrás no se desplaza. */
  sinScroll?: boolean
}

let abiertas = 0

/** Abre un componente como ventana. Para cerrarla, closeModal() de siempre. */
export function abrirVentana(contenido: Component, datos: Record<string, unknown> = {}, opciones: Opciones = {}): void {
  const raiz = document.getElementById('modalRoot')!
  const entrando = !raiz.innerHTML
  COLORES.forEach((c) => raiz.style.removeProperty(c))
  if (opciones.tema) themeEl(raiz, opciones.tema)
  if (opciones.sinScroll) document.body.classList.add('noscroll')
  // clave nueva cada vez: abrir otra ventana no debe heredar lo escrito en la anterior
  montar(raiz, Ventana, { contenido, datos, clase: opciones.clase ?? '', bloqueada: opciones.bloqueada ?? false, entrando }, String(++abiertas))
}
