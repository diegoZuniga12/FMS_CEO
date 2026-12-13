import { beforeEach, describe, expect, it } from 'vitest'
import type { Competencia, Ctx, Marca } from '../../src/mundo/tipos'
import { partida, type Partida } from './apoyo'

/** La FMS es una sola marca: lo que hace la compañía se nota en las ligas y lo que pasa en las ligas, en la compañía. */
const M = {
  fms: () => import('../../src/mundo/fms'), ligas: () => import('../../src/mundo/ligas'), marcas: () => import('../../src/mundo/patrocinios'), finanzas: () => import('../../src/mundo/finanzas'),
  consejo: () => import('../../src/mundo/consejo'), marketing: () => import('../../src/mundo/marketing'), personal: () => import('../../src/mundo/personal'), medios: () => import('../../src/mundo/medios'),
}
interface Hooks { taquilla: (k: string) => number; visitas: (k: string) => number; patrocinio: (k: string) => number; produccion: (k: string) => number; hypeInicial: (k: string) => number; streamer: (s: string, k: string) => number }
const ganchos = async (): Promise<Hooks> => (await import('../../src/juego/nucleo/ganchos.js')).mundo as unknown as Hooks
const ES = 'fms_espana'
let p: Partida, c: Ctx, k: Competencia
beforeEach(async () => { p = await partida(11, { dinero: 2e6, estrellas: 2 }); c = p.ctx(); k = (await M.ligas()).misFms(c)[0]! })

const contratarTodo = async (depto: string): Promise<void> => {
  const { crearCandidato } = await M.personal()
  for (let i = 0; i < 5; i++) c.m.cia.personal.push({ ...crearCandidato(c, depto as never), puesto: 'director', hab: 90, mot: 90 })
}

describe('lo que la compañía mueve en cada liga', () => {
  it('al empezar casi no cambia nada: el juego de siempre sigue igual de difícil', async () => {
    const { empujes } = await M.fms(), e = empujes(c, k)
    for (const x of [e.taquilla, e.visitas, e.patrocinio, e.produccion]) expect(Math.abs(x.v)).toBeLessThan(0.12)
    expect(Math.abs(e.hype.v)).toBeLessThan(3)
  })
  it('cada cosa que haces mueve lo suyo, y el motor lo aplica', async () => {
    const h = await ganchos(), antes = { t: h.taquilla(ES), v: h.visitas(ES), s: h.patrocinio(ES), p: h.produccion(ES), h: h.hypeInicial(ES) }
    await contratarTodo('negocio'); expect(h.patrocinio(ES)).toBeGreaterThan(antes.s + 0.08)
    await contratarTodo('marketing'); expect(h.visitas(ES)).toBeGreaterThan(antes.v)
    await contratarTodo('produccion'); expect(h.produccion(ES)).toBeLessThan(antes.p - 0.05)
    c.m.cia.marca['España'] = 800000
    k.pop = 95; expect(h.taquilla(ES)).toBeGreaterThan(antes.t); expect(h.hypeInicial(ES)).toBeGreaterThan(antes.h)
  })
  it('una liga que no existe no mueve nada', async () => {
    const h = await ganchos()
    expect([h.taquilla('nada'), h.patrocinio('nada'), h.hypeInicial('nada')]).toEqual([1, 1, 0])
  })
  it('explica por qué', async () => {
    const { empujes } = await M.fms()
    k.prod = 90
    expect(empujes(c, k).taquilla.partes.map((x) => x.txt)).toContain('Puesta en escena')
  })
  it('la opinión de los streamers es la misma en todas partes', async () => {
    const h = await ganchos(), { comentarJornada } = await M.medios(), s = c.m.streamers.find((x) => x.nombre === 'Force')!
    const antes = h.streamer('force', ES)
    for (let i = 0; i < 4; i++) comentarJornada(c, s, k, i + 1, true)
    expect(h.streamer('force', ES)).toBeGreaterThan(antes)
    expect(c.m.reacciones[0]!.txt).toContain(k.nombre)
  })
})

describe('patrocinadores de cada país', () => {
  const facil = async (): Promise<Marca> => { const { encaje, situacion } = await M.marcas(); c.m.cia.prest = 80; c.m.cia.perfil.fiab = 85; return c.m.marcas.filter((b) => situacion(c, b).que === 'libre').sort((x, y) => encaje(c, y) - y.exigencia - encaje(c, x) + x.exigencia)[0]! }
  it('las marcas del mundo y las del motor son las mismas', async () => {
    const { SPONSOR_BRANDS } = await import('../../src/juego/economia/patrocinadores.js'), nombres = new Set((SPONSOR_BRANDS as unknown as string[][]).map((b) => b[0]))
    expect(new Set(c.m.marcas.map((b) => b.nombre))).toEqual(nombres)
  })
  it('buscar una marca trae su oferta, colocarla la pone en esa liga y ya no está en otra', async () => {
    const { buscarMarca, situacion, marcasFms } = await M.marcas(), b = await facil()
    expect(buscarMarca(c, b.id).ok).toBe(true)
    expect(situacion(c, b).que).toBe('oferta')
    expect(buscarMarca(c, b.id).ok).toBe(false)
    const o = c.fms.ofertas(ES).find((x) => x.nombre === b.nombre)!
    expect(c.fms.colocar(ES, 0, o.id).ok).toBe(true)
    expect(marcasFms(c).map((x) => [x.k.enlace, x.m.nombre])).toEqual([[ES, b.nombre]])
    expect(c.fms.ofertas(ES).some((x) => x.nombre === b.nombre)).toBe(false)
    expect(situacion(c, b).que).toBe('tuya')
  })
  it('si la FMS no le encaja dice que no y tarda en volver a hablar', async () => {
    const { buscarMarca, encaje } = await M.marcas()
    const dura = [...c.m.marcas].sort((a, b) => encaje(c, a) / a.exigencia - encaje(c, b) / b.exigencia)[0]!
    expect(buscarMarca(c, dura.id).ok).toBe(false)
    expect(c.m.cia.vetos[dura.id]).toBeGreaterThan(c.m.abs)
    expect(buscarMarca(c, 'nada').ok).toBe(false)
  })
  it('se le puede quitar una marca a una organización rival, y le sienta mal', async () => {
    const { buscarMarca } = await M.marcas(), b = await facil(), o = c.m.orgs.find((x) => x.activa && x.tipo !== 'agencia')!
    c.m.patrocinios.push({ id: 'b_x', marca: b.id, de: o.id, anual: 1000, desde: 0, hasta: c.m.abs + 400 })
    const antes = c.m.cia.rel[o.id]?.v ?? 0
    expect(buscarMarca(c, b.id).ok).toBe(true)
    expect(c.m.patrocinios.some((x) => x.marca === b.id)).toBe(false)
    expect(c.m.cia.rel[o.id]!.v).toBeLessThan(antes)
  })
  it('Negocio por su cuenta llena los huecos antes de empezar, y con la temporada en marcha ya no propone colocar', async () => {
    const { marcasFms } = await M.marcas(), { mesConsejo } = await M.consejo()
    await contratarTodo('negocio')
    mesConsejo(c, false)
    expect(c.m.cia.recs.some((r) => r.accion.tipo === 'colocar')).toBe(true)
    c.m.cia.deptos.negocio.modo = 'delega'
    let vistas = -1, pendientes = -1
    p.temporada([ES], () => { if (vistas < 0) { vistas = marcasFms(p.ctx()).length; pendientes = p.m().cia.recs.filter((r) => r.accion.tipo === 'colocar').length } })
    expect([vistas, pendientes]).toEqual([1, 0])
  })
  it('aceptar el consejo coloca la marca', async () => {
    const { marcasFms } = await M.marcas(), { mesConsejo, aceptar } = await M.consejo()
    await contratarTodo('negocio')
    mesConsejo(c, false)
    expect(aceptar(c, c.m.cia.recs.find((r) => r.accion.tipo === 'colocar')!.id).ok).toBe(true)
    expect(marcasFms(c)).toHaveLength(1)
  })
})

describe('un solo libro de cuentas', () => {
  it('lo que apunta el libro es lo que se mueve en la caja, sin contar nada dos veces', async () => {
    const { balanceAnio } = await M.finanzas(), { cuentasDe } = await M.fms(), { mejorColocacion } = await M.marcas(), { lanzarCampana } = await M.marketing()
    const x = mejorColocacion(c)!
    c.fms.colocar(ES, x.hueco, x.m.id)
    const caja = c.empresa.money
    lanzarCampana(c, { canal: 'redes', objetivo: 'marca', pais: 'España', seg: 'jovenes', ppto: 5000, semanas: 6 })
    let fin = 0, saldo = 0, liga = { patrocinio: 0, taquilla: 0, saldo: 0 }
    p.temporada([ES], () => { const y = p.ctx(); fin = y.empresa.money; saldo = balanceAnio(y, y.anio).saldo; const l = p.m().comps.find((q) => q.enlace === ES)!; liga = cuentasDe(y, l) })
    const b = balanceAnio(p.ctx(), p.ctx().anio - 1)
    expect(b.in.patrocinios).toBeGreaterThan(0); expect(b.in.taquilla).toBeGreaterThan(0); expect(b.out.fichajes).toBeGreaterThan(0); expect(b.out.marketing).toBe(5000)
    expect(Math.abs(fin - caja - saldo)).toBeLessThan(60)
    expect(liga.patrocinio).toBeGreaterThan(0); expect(liga.taquilla).toBeGreaterThan(0)
    const h = p.m().comps.find((q) => q.enlace === ES)!.hist[0]!
    expect(Math.abs(h.saldo - liga.saldo)).toBeLessThan(8000) // el cierre reparte además la promoción de la liga
  })
})

describe('la FMS entre las marcas del freestyle', () => {
  it('tiene su puesto por prestigio y las agencias no cuentan', async () => {
    const { tablaMarcas, puestoFms } = await M.fms()
    c.m.cia.prest = 99.5
    expect(puestoFms(c)).toBe(1)
    c.m.cia.prest = 1
    const t = tablaMarcas(c)
    expect(puestoFms(c)).toBe(t.length)
    expect(t.some((x) => x.o?.tipo === 'agencia')).toBe(false)
  })
  it('en cada país se ve contra quién compite', async () => {
    const { rivalesDe } = await M.fms(), l = rivalesDe(c, k)
    expect(l.length).toBeGreaterThan(0)
    expect(l.every((x) => x.pais === 'España' && !x.propia)).toBe(true)
  })
})

describe('Pandemia', () => {
  it('se juega sin público, también para la compañía', async () => {
    const q = await partida(6, { modo: 'pandemia', dinero: 2e6 })
    let asist = -1, taquilla = -1
    q.temporada([ES], () => { const y = q.ctx(); asist = q.m().comps.find((x) => x.enlace === ES)!.ed?.asist ?? -1; taquilla = y.m.cia.cuentas[ES]?.merch ?? -1 })
    expect(asist).toBe(0)
    expect(taquilla).toBe(0)
  })
})
