import { describe, expect, test, vi } from 'vitest'
// @ts-expect-error: módulo de pruebas sin tipos
import { ESCENARIOS, huella, jugar } from './escenarios.mjs'
import { cargarJuego, type Juego } from './juego'

const estado = (g: Juego) => JSON.stringify([g.state.company, g.state.freestylers, g.state.seasons])

describe('partida nueva', () => {
  test('empieza con el dinero inicial, sin estrellas y en pretemporada', async () => {
    const g = await cargarJuego()
    g.crearPartida('  Mi empresa ')
    expect(g.state.company).toMatchObject({ name: 'Mi empresa', stars: 0, money: g.START_MONEY })
    expect(g.cur().phase).toBe('pre')
  })

  test('sin nombre se llama FMS', async () => {
    const g = await cargarJuego()
    g.crearPartida('')
    expect(g.state.company.name).toBe('FMS')
  })

  test('no deja empezar la temporada si falta algo, y avisa del motivo', async () => {
    const g = await cargarJuego()
    g.crearPartida('FMS')
    const toast = vi.fn()
    g.conectarPantalla({ toast })
    g.startSeason()
    expect(g.cur().phase).toBe('pre')
    expect(toast).toHaveBeenCalledWith(g.preseasonIssues(g.cur())[0])
  })
})

describe('ligas', () => {
  test('en el todos contra todos nadie repite rival ni descansa', async () => {
    const g = await cargarJuego()
    const ids = Array.from({ length: 10 }, (_, i) => `f${i}`)
    const jornadas: { a: string; b: string }[][] = g.buildRoundRobin(ids)
    expect(jornadas).toHaveLength(9)
    for (const j of jornadas) expect(new Set(j.flatMap((m) => [m.a, m.b])).size).toBe(10)
    expect(new Set(jornadas.flat().map((m) => [m.a, m.b].sort().join())).size).toBe(45)
  })

  test('la clasificación da 3 puntos por victoria y reparte 2-1 en réplica', async () => {
    const g = await cargarJuego()
    const L = {
      key: 'fms_espana', competitors: ['a', 'b', 'c', 'd'],
      rounds: [[{ a: 'a', b: 'b', result: { winner: 'a', loser: 'b' } }, { a: 'c', b: 'd', result: { winner: 'd', loser: 'c', tiebreak: true } }]],
    }
    const puntos = Object.fromEntries(g.computeStandings(L).map((f: { id: string; pts: number }) => [f.id, f.pts]))
    expect(puntos).toEqual({ a: 3, b: 0, c: 1, d: 2 })
  })
})

describe('guardado', () => {
  test('guardar y cargar devuelve la misma partida, con temporadas antiguas comprimidas', async () => {
    const g = await cargarJuego(11)
    jugar(g, ESCENARIOS[0])
    g.saveNow()
    // la copia sale del propio guardado: las fotos de los tuits no se escriben
    const guardado = JSON.stringify(g.readSlot(1))
    const almacen = localStorage
    expect(almacen.getItem('fms_ceo_slot_1_s0')).toMatch(/^LZ1:/)

    const otra = await cargarJuego(1, almacen)
    expect(otra.load(1)).toBe(true)
    expect(otra.state.company.name).toBe('Prueba')
    expect(otra.state.seasons).toHaveLength(3)
    expect(JSON.stringify(otra.state.seasons)).toBe(JSON.stringify(JSON.parse(guardado).seasons))
  })

  test('las fotos de los tuits no ocupan sitio en la partida, ni las nuevas ni las de antes', async () => {
    const g = await cargarJuego()
    expect(g.saveStr({ t: 'hola', img: 'img/caras/gazir.jpg' })).toBe('{"t":"hola"}')
    expect(g.saveStr({ t: 'hola', img: 'data:image/jpeg;base64,AAAA' })).toBe('{"t":"hola"}')
  })

  test('cargar un hueco vacío no rompe nada', async () => {
    const g = await cargarJuego()
    expect(g.load(3)).toBe(false)
  })
})

test('si no alcanza para el siguiente line up, la empresa quiebra y no hay otra temporada', async () => {
  const g = await cargarJuego(11)
  jugar(g, ESCENARIOS[0])
  const showBankrupt = vi.fn()
  g.conectarPantalla({ showBankrupt })
  expect(g.state.company.money).toBeLessThan(g.minLineupCost(g.cur()))
  g.nextSeason()
  expect(showBankrupt).toHaveBeenCalledOnce()
  expect(g.state.seasons).toHaveLength(3)
})

describe('el azar manda', () => {
  test('misma semilla, misma partida; otra semilla, otra partida', async () => {
    const corta = { ...ESCENARIOS[4], temporadas: 1 }
    const huellas: string[] = []
    for (const semilla of [7, 7, 8]) {
      const g = await cargarJuego(semilla)
      jugar(g, corta)
      huellas.push(huella(estado(g)))
    }
    expect(huellas[0]).toBe(huellas[1])
    expect(huellas[0]).not.toBe(huellas[2])
  })
})
