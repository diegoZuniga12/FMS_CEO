import type { ComputedRef } from 'vue'
import { contexto, cuadrarCuentas } from '../mundo/conexion'
import type { Ctx, Resultado } from '../mundo/tipos'
import { altoLibre } from '../pantallas/pc.js'
import { render, toast } from '../pantallas/nucleo/interfaz.js'
import { useJuego } from './juego'

/** Lo mismo que useJuego, pero recibe el mundo (organizaciones, carreras, tu compañía) ya preparado. */
const vivo = useJuego(() => { cuadrarCuentas(); return contexto() })
export const useMundo = <T>(leer: (c: Ctx) => T): ComputedRef<T> => useJuego(() => leer(vivo.value))

/** Hace algo en el mundo, cuenta cómo ha ido y repinta (que también guarda). */
export function hacer<T extends Resultado>(accion: (c: Ctx) => T): T {
  const r = accion(contexto())
  toast(r.txt)
  render()
  return r
}

/** Franja de título y márgenes del bloque que las contiene. */
const RELLENO = 30
/** Filas que caben sin alargar la página. */
export const filas = (alto: number, ocupado: number, minimo = 4): number => Math.max(minimo, Math.floor((altoLibre() - RELLENO - ocupado) / alto))
