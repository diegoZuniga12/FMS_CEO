import { describe, expect, it, vi } from 'vitest'
import { partida } from './apoyo'

const sinDecimales = (x: unknown): unknown => JSON.parse(JSON.stringify(x, (_, v: unknown) => (typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v)))

describe('guardado del mundo', () => {
  it('vuelve igual que se fue, con los retirados', async () => {
    const p = await partida(3, { dinero: 3e7, estrellas: 2 })
    p.temporada()
    const antes = sinDecimales(p.m()), retirados = sinDecimales(p.g.state.retirados)
    p.g.saveNow()
    p.g.state.company = null
    expect(p.g.load(1)).toBe(true)
    expect(p.m()).toEqual(antes)
    expect(p.g.state.retirados).toEqual(retirados)
    expect(p.g.state.retirados.length).toBeGreaterThan(0)
  })
  it('mientras se juega se escribe por partes y acaba completo', async () => {
    const p = await partida(4)
    localStorage.removeItem('fms_ceo_slot_1_mundo')
    p.g.save()
    vi.advanceTimersByTime(30000)
    expect(p.g.leerMundo(1).mundo).toEqual(sinDecimales(p.m()))
  })
  it('una partida sin mundo lo crea al cargarla', async () => {
    const p = await partida(5)
    p.g.saveNow()
    localStorage.removeItem('fms_ceo_slot_1_mundo')
    expect(p.g.load(1)).toBe(true)
    expect(p.m().comps.length).toBeGreaterThan(20)
  })
  it('si el archivo del mundo está dañado, la partida se abre y el mundo empieza de nuevo', async () => {
    const p = await partida(8, { dinero: 123456 })
    p.g.saveNow()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    for (const roto of ['{{{', '{}', JSON.stringify({ resto: 'basura' })]) {
      localStorage.setItem('fms_ceo_slot_1_mundo', roto)
      expect(p.g.load(1)).toBe(true)
      expect(p.g.state.company.money).toBe(123456)
      expect(p.m().comps.length).toBeGreaterThan(20)
    }
  })
  it('borrar el slot borra también el mundo', async () => {
    const p = await partida(6)
    p.g.saveNow()
    p.g.clearSlot(1)
    expect(localStorage.getItem('fms_ceo_slot_1_mundo')).toBeNull()
  })
})
