import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'

export function verJornada(clave: string, j: number): void {
  estado().ui[`jnav_${clave}`] = j
  render()
}
