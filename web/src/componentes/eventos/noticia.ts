import type { EventoUnico } from '../../tipos'
import type { Boton } from '../comunes/boton'
import type { Parrafo } from '../comunes/texto-rico'

export type Bloque =
  | Parrafo
  /** Dos freestylers, uno contra otro. `foto` y `letra`: tamaños. */
  | { duelo: [string, string]; foto: number; letra: number }
  | { logo: string; alt: string; redondo?: boolean }
  /** Visitas de antes y de después. */
  | { visitas: [number, number] }

/** Lo que cuenta la ventana de un evento. */
export interface Noticia {
  seccion: string
  titulo: string
  bloques: Bloque[]
  /** Enseña arriba la cara del protagonista. */
  conCara?: boolean
  /** Si no hay, solo «Seguir». */
  botones?: Boton[]
}

export type Redactor = (ev: EventoUnico) => Noticia

export const duelo = (a: string, b: string, foto = 34, letra = 17): Bloque => ({ duelo: [a, b], foto, letra })
