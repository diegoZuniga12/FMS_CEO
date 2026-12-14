import { beforeEach, describe, expect, test, vi } from 'vitest'
import type { Plazas } from '../src/componentes/red-bull/plazas'
import type { Temporada } from '../src/tipos'
import { cargarJuego, type Juego } from './juego'

let g: Juego
let plazasDe: (s: Temporada) => Plazas
let motivoCorto: (motivo: string) => string

beforeEach(async () => {
  g = await cargarJuego()
  g.crearPartida('FMS')
  g.conectarPantalla({ toast: vi.fn(), render: vi.fn() })
  // después de cargar: así comparte los módulos de esta partida
  ;({ plazasDe, motivoCorto } = await import('../src/componentes/red-bull/plazas'))
})

describe('plazas del Red Bull Internacional', () => {
  test('antes del sorteo solo está el podio y falta todo lo demás', () => {
    const { ocupadas, libres } = plazasDe(g.cur())
    expect(ocupadas.map((o) => g.fby(o.id).name)).toEqual(['Chuty', 'Aczino', 'Gazir'])
    expect(libres).toHaveLength(13)
    expect(libres.filter((l) => l.que === 'Votación')).toHaveLength(3)
  })

  test('cada torneo jugado ocupa la plaza de su campeón', () => {
    const s = g.cur()
    g.rbDraw(s)
    const [primero] = [...s.rb.events].sort((a, b) => a.day - b.day)
    g.runRBEvent(s, primero, primero.day)
    const { ocupadas, libres, campeonesPorDecidir } = plazasDe(s)
    expect(ocupadas.at(-1)).toEqual({ id: primero.champion, motivo: `Campeón ${g.rbdef(primero.key).name}` })
    expect(ocupadas.length + libres.length).toBe(16)
    expect(campeonesPorDecidir).toBe(s.rb.events.length - 1)
    expect(libres.map((l) => l.que)).not.toContain(g.rbdef(primero.key).name)
  })

  test.each([
    ['Campeón Red Bull España', 'Ganó España'],
    ['Campeón Torneo de Plazas', 'Ganó Plazas'],
    ['Podio del Internacional anterior (2º)', '2º el año pasado'],
    ['Votación (comodín)', 'Por votación'],
    ['Plaza vacante (fama)', 'Por fama'],
    ['Podio 2027', 'Podio 2027'],
  ])('«%s» se abrevia a «%s»', (largo, corto) => expect(motivoCorto(largo)).toBe(corto))
})
