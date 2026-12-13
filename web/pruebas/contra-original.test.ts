import { expect, test } from 'vitest'
// @ts-expect-error: módulo de pruebas sin tipos
import { ESCENARIOS, jugar } from './escenarios.mjs'
import { cargarJuego } from './juego'
import original from './referencia/original.json'

type Resultado = { temporadas: unknown[]; huellas: string[] }

// Cada huella resume TODO el estado de la partida cada 60 días de juego:
// si cambia un solo dato respecto al juego original, deja de coincidir.
test.each(ESCENARIOS as { nombre: string; semilla: number }[])('igual que el original: $nombre', async (escenario) => {
  const juego = await cargarJuego(escenario.semilla)
  const esperado = (original as Record<string, Resultado>)[escenario.nombre]!
  const obtenido: Resultado = jugar(juego, escenario)
  expect(obtenido.temporadas).toEqual(esperado.temporadas)
  expect(obtenido.huellas).toEqual(esperado.huellas)
})
