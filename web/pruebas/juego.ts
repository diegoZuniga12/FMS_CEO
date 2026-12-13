import { vi } from 'vitest'
// @ts-expect-error: módulo de pruebas sin tipos
import { azar } from './escenarios.mjs'

const modulos = import.meta.glob<Record<string, unknown>>('../src/juego/**/*.js')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Juego = Record<string, any>

class AlmacenDePrueba {
  private datos = new Map<string, string>()
  getItem(k: string) { return this.datos.get(k) ?? null }
  setItem(k: string, v: string) { this.datos.set(k, String(v)) }
  removeItem(k: string) { this.datos.delete(k) }
}

/** Carga toda la lógica desde cero, sin pantallas, y con el azar fijado. */
export async function cargarJuego(semilla = 1, almacen: unknown = new AlmacenDePrueba()): Promise<Juego> {
  vi.resetModules()
  vi.useFakeTimers({ now: 1.8e12 })
  vi.stubGlobal('localStorage', almacen)
  await import('../src/juego/index.js')
  const cargados = await Promise.all(Object.values(modulos).map((cargar) => cargar()))
  vi.spyOn(Math, 'random').mockImplementation(azar(semilla))
  return new Proxy({}, {
    get(_, nombre: string) {
      if (nombre === 'then') return undefined // no es una promesa
      const modulo = cargados.find((m) => nombre in m)
      if (!modulo) throw new Error(`Ningún módulo de src/juego exporta «${nombre}»`)
      return modulo[nombre]
    },
  })
}
