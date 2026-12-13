import { describe, expect, test, vi } from 'vitest'
import { cargarJuego, type Juego } from './juego'

const NUEVO = { key: 'new', name: 'Prueba MC', country: 'México', nivel: 70, fama: 60, style: 'Punchline' }

function crear(g: Juego, datos = {}) {
  g.state.ui.dbE = { ...NUEVO, ...datos }
  g.dbSave()
}

describe('competidores creados por ti', () => {
  test('aparecen en la base de datos y en las partidas nuevas', async () => {
    const g = await cargarJuego()
    crear(g)
    expect(g.dbList().at(-1)).toMatchObject({ name: 'Prueba MC', nivel: 70, fama: 60, custom: true })
    g.crearPartida('FMS')
    expect(g.state.freestylers.some((f: { name: string }) => f.name === 'Prueba MC')).toBe(true)
  })

  test('sin nombre no se guardan y se avisa', async () => {
    const g = await cargarJuego()
    const toast = vi.fn()
    g.conectarPantalla({ toast })
    crear(g, { name: '   ' })
    expect(g.customFS()).toHaveLength(0)
    expect(toast).toHaveBeenCalledWith('Ponle un nombre.')
  })

  test('si el nombre ya existe se tratan como personas distintas', async () => {
    const g = await cargarJuego()
    crear(g, { name: 'Aczino' })
    const [creado] = g.customFS()
    expect(creado.name).not.toBe('Aczino')
    expect(creado.name.replace(/​/g, '')).toBe('Aczino')
  })
})

describe('editar a un competidor del juego', () => {
  test('el cambio se guarda y se puede deshacer', async () => {
    const g = await cargarJuego()
    const buscar = () => g.dbList().find((f: { name: string }) => f.name === 'Aczino')
    const antes = buscar()
    g.state.ui.dbE = { ...antes, nivel: 1 }
    g.dbSave()
    expect(buscar()).toMatchObject({ nivel: 1, edited: true })
    g.dbRestore('Aczino')
    expect(buscar()).toEqual(antes)
  })
})

describe('modo editor', () => {
  const borrador = (f: Record<string, unknown>, cambios = {}) => ({ id: f.id, name: f.name, photo: null, nivel: 50, fama: 50, hype: 50, style: 'Flow', ...cambios })

  async function conPartida() {
    const g = await cargarJuego()
    g.crearCompetidor({ name: ' Mío MC ', country: 'Chile', style: 'Punchline', photo: null })
    g.crearPartida('FMS')
    const buscar = (nombre: string) => g.state.freestylers.find((f: { name: string }) => f.name === nombre)
    return { g, buscar }
  }

  test('crear uno lo deja en la base, sin espacios de más', async () => {
    const { g, buscar } = await conPartida()
    expect(g.customFS()).toMatchObject([{ name: 'Mío MC', country: 'Chile' }])
    expect(buscar('Mío MC')).toMatchObject({ custom: true, nivel: 50 })
    expect(g.crearCompetidor({ name: '  ', country: 'Chile', style: 'Flow' })).toBe(false)
  })

  test('de los reales cambian los números, pero no el nombre', async () => {
    const { g, buscar } = await conPartida()
    const real = buscar('Aczino')
    expect(g.guardarCompetidor(borrador(real, { name: 'Otro', nivel: 120 }))).toBe(true)
    expect(real).toMatchObject({ name: 'Aczino', nivel: 99, fama: 50, style: 'Flow' })
  })

  test('a los tuyos se les cambia el nombre, también en la base', async () => {
    const { g, buscar } = await conPartida()
    const mio = buscar('Mío MC')
    expect(g.guardarCompetidor(borrador(mio, { name: 'Aczino' }))).toBe(false)
    expect(g.guardarCompetidor(borrador(mio, { name: 'Nuevo MC' }))).toBe(true)
    expect(mio.name).toBe('Nuevo MC')
    expect(g.customFS()[0]).toMatchObject({ name: 'Nuevo MC', style: 'Flow' })
  })

  test('si uno tuyo ya es oficial, puede heredar su historial', async () => {
    const { g, buscar } = await conPartida()
    const mio = buscar('Mío MC')
    g.state.freestylers.push({ ...buscar('Aczino'), id: 'oficial', name: 'Mío MC' })
    g.state.seasons[0].prueba = { [mio.id]: 1 }
    expect(g.officialClashes()).toHaveLength(1)
    g.fusionarCompetidor(mio.cid, true)
    expect(g.officialClashes()).toHaveLength(0)
    expect(g.state.seasons[0].prueba).toEqual({ oficial: 1 })
    expect(g.state.freestylers).not.toContain(mio)
  })
})

describe('jurados creados por ti', () => {
  test('quedan disponibles para las ligas', async () => {
    const g = await cargarJuego()
    g.state.ui.dbJ = { name: 'Jurado Prueba', country: 'Chile', cost: 500, likes: ['Punchline', 'Punchline'] }
    g.dbJdSave()
    expect(g.JUDGES.find((j: { name: string }) => j.name === 'Jurado Prueba')).toMatchObject({ cost: 500, likes: ['Punchline'], custom: true })
  })
})

describe('patrocinadores', () => {
  async function conOferta() {
    const g = await cargarJuego(3)
    g.crearPartida('FMS')
    g.toggleLeague('fms_espana')
    g.sponsorOffers(1, 3)
    return { g, oferta: g.spPool('fms_espana')[0] }
  }

  test('colocar uno da ingresos y lo saca de las ofertas', async () => {
    const { g, oferta } = await conOferta()
    g.assignSponsor('fms_espana', 0, oferta.id)
    expect(g.leagueSponsors('fms_espana')[0].id).toBe(oferta.id)
    expect(g.spPool('fms_espana')).not.toContain(oferta)
    expect(g.sponsorIncome('fms_espana')).toBeGreaterThan(0)
  })

  test('con contrato cerrado no se puede quitar esa temporada', async () => {
    const { g, oferta } = await conOferta()
    g.assignSponsor('fms_espana', 0, oferta.id)
    g.removeSponsor('fms_espana', 0)
    expect(g.leagueSponsors('fms_espana')[0].id).toBe(oferta.id)
  })

  test('en la primera temporada solo hay un hueco', async () => {
    const { g, oferta } = await conOferta()
    g.assignSponsor('fms_espana', 1, oferta.id)
    expect(g.leagueSponsors('fms_espana')[1]).toBeNull()
  })
})
