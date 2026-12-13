import { h, render, type Component } from 'vue'

/**
 * El juego cambia de pantalla llamando a funciones (`render()`, `abrirVentana()`…), así que cada hueco
 * de la página (#topbar, #app, #modalRoot y las capas) se pinta aparte.
 * Con otra `clave` el componente se crea de cero; con la misma, se actualiza.
 */
export function montar(hueco: Element, componente: Component, props: Record<string, unknown> = {}, clave?: string): void {
  render(h(componente, { ...props, key: clave }), hueco)
}

export function vaciar(hueco: Element): void {
  render(null, hueco)
}
