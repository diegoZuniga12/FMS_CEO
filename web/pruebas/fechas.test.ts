import { beforeEach, describe, expect, test, vi } from 'vitest'
import { cargarJuego, type Juego } from './juego'

const ESPANA = 'fms_espana'
const toast = vi.fn()
let g: Juego

const fechas = (clave = ESPANA): number[] => g.cur().leagues[clave].dates

/** Un día sin nada, lejos de las fechas ya puestas. */
function diaLibre(desde: number): number {
  const s = g.cur()
  const ocupados = new Set([...Object.keys(g.rbByDay(s)), ...Object.keys(g.underByDay(s)), ...Object.keys(g.eventsByDay(s))].map(Number))
  let dia = desde
  while (ocupados.has(dia)) dia++
  return dia
}

beforeEach(async () => {
  g = await cargarJuego()
  g.crearPartida('FMS')
  toast.mockClear()
  g.conectarPantalla({ toast, render: vi.fn() })
  const s = g.cur()
  if (!s.activeKeys.includes(ESPANA)) { s.activeKeys.push(ESPANA); s.leagues[ESPANA] ??= g.newLeague(ESPANA) }
  s.leagues[ESPANA].competitors = g.state.freestylers.slice(0, g.lgSize(ESPANA, s)).map((f: { id: string }) => f.id)
})

describe('poner fechas a mano', () => {
  test('tocar un día libre pone la fecha y tocarlo otra vez la quita', () => {
    const dia = diaLibre(60)
    g.cambiarFecha(dia)
    expect(fechas()).toEqual([dia])
    g.cambiarFecha(dia)
    expect(fechas()).toEqual([])
  })

  test('sin el line up completo no deja poner fechas', () => {
    g.cur().leagues[ESPANA].competitors.pop()
    g.cambiarFecha(diaLibre(60))
    expect(fechas()).toEqual([])
    expect(toast).toHaveBeenCalledWith('Primero completa los fichajes de todas las ligas.')
  })

  test('no deja dos jornadas de la misma liga en días seguidos', () => {
    g.cur().leagues[ESPANA].dates = [60]
    g.cambiarFecha(61)
    expect(fechas()).toEqual([60])
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('al menos un día libre'))
  })

  test('no deja más jornadas de las que tiene la liga', () => {
    const llenas = Array.from({ length: g.nJ(ESPANA) }, (_, i) => 60 + i * 3)
    g.cur().leagues[ESPANA].dates = [...llenas]
    g.cambiarFecha(diaLibre(200))
    expect(fechas()).toEqual(llenas)
    expect(toast).toHaveBeenCalledWith(expect.stringContaining(`ya tiene sus ${g.nJ(ESPANA)} fechas`))
  })

  test('las jornadas nacionales van antes del Internacional, y el Internacional después', () => {
    const s = g.cur()
    s.intlEnabled = true
    s.intl.date = 300
    g.cambiarFecha(diaLibre(310))
    expect(fechas()).toEqual([])
    s.intl.date = null
    s.leagues[ESPANA].dates = Array.from({ length: g.nJ(ESPANA) }, (_, i) => 60 + i * 3)
    g.elegirLiga(g.INTL.key)
    g.cambiarFecha(diaLibre(20))
    expect(s.intl.date).toBeNull()
    const dia = diaLibre(310)
    g.cambiarFecha(dia)
    expect(s.intl.date).toBe(dia)
  })
})
