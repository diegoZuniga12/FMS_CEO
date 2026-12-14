import { beforeEach, describe, expect, test } from 'vitest'
import { state } from '../src/juego/nucleo/estado.js'
import { faltaElegir, jornadaVista } from '../src/componentes/liga/jornada-vista'
import type { Liga } from '../src/tipos'

const liga = (cambios: Partial<Liga>): Liga => ({ key: 'fms_espana', manual: true, finished: false, confirmed: {}, played: 2, ...cambios }) as unknown as Liga

describe('la jornada que se abre al entrar en una liga', () => {
  beforeEach(() => { delete (state as unknown as { ui: Record<string, unknown> }).ui['jnav_fms_espana'] })

  test('la próxima, si espera sus cruces', () => expect(jornadaVista(liga({}), 'fms_espana')).toBe(2))
  test('la última jugada, si los cruces ya están elegidos', () => expect(jornadaVista(liga({ confirmed: { 2: true } }), 'fms_espana')).toBe(1))
  test('la última jugada, si los cruces se sortean solos', () => expect(jornadaVista(liga({ manual: false }), 'fms_espana')).toBe(1))
  test('la que se haya elegido en las casillas manda', () => {
    (state as unknown as { ui: Record<string, unknown> }).ui['jnav_fms_espana'] = 0
    expect(jornadaVista(liga({}), 'fms_espana')).toBe(0)
  })
  test('una liga acabada no pide cruces', () => expect(faltaElegir(liga({ finished: true }))).toBe(false))
})
