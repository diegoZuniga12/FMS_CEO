import { beforeEach, describe, expect, test, vi } from 'vitest'
import { cargarJuego, type Juego } from './juego'

const toast = vi.fn()
let g: Juego

const candidatos = (): string[] => g.rbCandidates(g.cur())
const votar = (ids: string[]): void => ids.forEach((id) => g.votarComodin(id))

beforeEach(async () => {
  g = await cargarJuego()
  g.crearPartida('FMS')
  toast.mockClear()
  g.conectarPantalla({ toast, render: vi.fn() })
  // todos los nacionales jugados y el día de votar
  const s = g.cur()
  g.rbDraw(s)
  s.rb.events.forEach((e: { day: number }) => g.runRBEvent(s, e, e.day))
  s.day = s.rb.inter.voteDay
})

describe('votación de comodines', () => {
  test('votar dos veces al mismo quita el voto', () => {
    const [uno, dos] = candidatos()
    votar([uno!, dos!, uno!])
    expect(g.state.ui.rbVotes).toEqual([dos])
  })

  test('no deja poner un cuarto voto', () => {
    const ids = candidatos().slice(0, 4)
    votar(ids)
    expect(g.state.ui.rbVotes).toEqual(ids.slice(0, 3))
    expect(toast).toHaveBeenCalledWith('Ya tienes 3 votos. Quita uno para cambiarlo.')
  })

  test('con menos de tres votos no se cierra', () => {
    votar(candidatos().slice(0, 2))
    expect(g.confirmarComodines()).toBe(false)
    expect(g.cur().rb.inter.voted).toBe(false)
  })

  test('al enviar los tres pasan los de más fama y quedan 16 clasificados', () => {
    const votos = candidatos().slice(0, 3)
    votar(votos)
    expect(g.confirmarComodines()).toBe(true)
    const { inter } = g.cur().rb
    const fama = (id: string): number => g.fby(id).fama
    const masFama = candidatos().map(fama).sort((a, b) => b - a).slice(0, 3)
    expect(inter.userVotes).toEqual(votos)
    expect(inter.votedIn.map(fama)).toEqual(masFama)
    expect(inter.qualifiers).toHaveLength(16)
    expect(g.state.ui.rbVotes).toEqual([])
  })
})
