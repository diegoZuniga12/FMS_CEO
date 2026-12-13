import { beforeEach, describe, expect, it } from 'vitest'
import type { Ctx } from '../../src/mundo/tipos'
import { partida, type Partida } from './apoyo'

/** Todo lo que puede hacer la persona que juega con su compañía, sobre una partida de verdad. */
const M = {
  personal: () => import('../../src/mundo/personal'), contratos: () => import('../../src/mundo/contratos'), desarrollo: () => import('../../src/mundo/desarrollo'),
  marketing: () => import('../../src/mundo/marketing'), alianzas: () => import('../../src/mundo/alianzas'),
  ligas: () => import('../../src/mundo/ligas'), consejo: () => import('../../src/mundo/consejo'), finanzas: () => import('../../src/mundo/finanzas'), cruces: () => import('../../src/mundo/cruces'),
}
let p: Partida, c: Ctx
beforeEach(async () => { p = await partida(11, { dinero: 2e6 }); c = p.ctx() })

describe('personal', () => {
  it('contratar sube la capacidad del departamento y despedir la baja', async () => {
    const { contratar, despedir, capacidad } = await M.personal()
    const e = c.m.cia.candidatos.find((x) => x.rep <= c.m.cia.prest + 55)!
    const antes = capacidad(c, e.depto), caja = c.empresa.money
    expect(contratar(c, e.id).ok).toBe(true)
    expect(capacidad(c, e.depto)).toBeGreaterThan(antes)
    expect(c.empresa.money).toBeLessThan(caja)
    expect(contratar(c, e.id).ok).toBe(false)
    expect(despedir(c, e.id).ok).toBe(true)
    expect(capacidad(c, e.depto)).toBe(antes)
  })
  it('sin dinero no se contrata', async () => {
    const { contratar } = await M.personal()
    c.empresa.money = 10
    expect(contratar(c, c.m.cia.candidatos[0]!.id).ok).toBe(false)
    expect(c.m.cia.personal).toHaveLength(0)
  })
})

describe('contratos con freestylers', () => {
  const libre = (): string => c.gente.filter((f) => !f.exclusivo && !c.m.carreras[f.id]!.rep_org).sort((a, b) => a.fama - b.fama)[0]!.id
  it('una buena oferta a alguien humilde se firma, una ridícula no', async () => {
    const { ofertaBase, ofrecer, leerOferta } = await M.contratos()
    const id = libre(), o = ofertaBase(c, id, 'desarrollo')
    expect(leerOferta(c, c.persona(id)!, c.m.carreras[id]!, { ...o, mensual: 0 }).saldo).toBeLessThan(leerOferta(c, c.persona(id)!, c.m.carreras[id]!, o).saldo)
    expect(ofrecer(c, id, { ...o, mensual: o.mensual * 3, parte: 0 }).r).toBe('acepta')
    expect(c.m.cia.contratos[0]!.f).toBe(id)
    expect(ofrecer(c, id, o).r).toBe('no')
  })
  it('a una estrella mundial una compañía nueva se le queda pequeña', async () => {
    const { ofertaBase, ofrecer } = await M.contratos()
    const f = c.gente.filter((x) => !x.exclusivo).sort((a, b) => b.fama - a.fama)[0]!
    expect(ofrecer(c, f.id, ofertaBase(c, f.id, 'exclusiva')).r).not.toBe('acepta')
  })
  it('rechaza números sin sentido', async () => {
    const { ofertaBase, ofrecer } = await M.contratos()
    const id = libre(), o = ofertaBase(c, id, 'desarrollo')
    for (const mal of [{ mensual: -1 }, { mensual: NaN }, { meses: 0 }, { parte: 0.9 }]) expect(ofrecer(c, id, { ...o, ...mal }).ok).toBe(false)
  })
  it('rescindir cuesta y deja libre', async () => {
    const { ofertaBase, ofrecer, rescindir } = await M.contratos()
    const id = libre(), o = ofertaBase(c, id, 'desarrollo')
    ofrecer(c, id, { ...o, mensual: 2000, parte: 0 })
    const x = c.m.cia.contratos[0]!, caja = c.empresa.money
    expect(rescindir(c, x.id).ok).toBe(true)
    expect(c.empresa.money).toBeLessThan(caja)
    expect(c.m.cia.contratos).toHaveLength(0)
  })
})

describe('formación y ojeo', () => {
  it('un programa cobra, no se puede repetir a la vez y acaba subiendo el nivel', async () => {
    const { ofertaBase, ofrecer } = await M.contratos(), { iniciarPrograma } = await M.desarrollo()
    const f = c.gente.filter((x) => !x.exclusivo && !c.m.carreras[x.id]!.rep_org && c.m.carreras[x.id]!.pot - x.nivel > 14).sort((a, b) => a.fama - b.fama)[0]!
    expect(iniciarPrograma(c, f.id, 'tecnica', 2).ok).toBe(false)
    ofrecer(c, f.id, { ...ofertaBase(c, f.id, 'desarrollo'), mensual: 3000, parte: 0 })
    const antes = c.m.carreras[f.id]!.at.tecnica
    expect(iniciarPrograma(c, f.id, 'tecnica', 3).ok).toBe(true)
    expect(iniciarPrograma(c, f.id, 'tecnica', 1).ok).toBe(false)
    p.temporada()
    expect(c.m.cia.programas).toHaveLength(0)
    expect(c.m.carreras[f.id]!.at.tecnica).toBeGreaterThan(antes)
  })
  it('una búsqueda termina con informes', async () => {
    const { enviarOjeo } = await M.desarrollo()
    expect(enviarOjeo(c, 'México', 'plaza').ok).toBe(true)
    p.temporada()
    expect(c.m.cia.ojeos).toHaveLength(0)
    expect(c.m.cia.informes.length).toBeGreaterThan(0)
    for (const i of c.m.cia.informes) expect(i.pot[0]).toBeLessThanOrEqual(i.pot[1])
  })
})

describe('marketing', () => {
  it('una campaña de marca da a conocer la FMS, y más presupuesto llega a más gente', async () => {
    const { lanzarCampana, alcanceEsperado, marcaEn } = await M.marketing()
    const plan = { canal: 'redes', objetivo: 'marca', pais: 'España', seg: 'jovenes', ppto: 20000, semanas: 8 } as const
    expect(alcanceEsperado(c, plan)).toBeGreaterThan(alcanceEsperado(c, { ...plan, ppto: 2000 }))
    expect(alcanceEsperado(c, { ...plan, ppto: 40000 })).toBeLessThan(alcanceEsperado(c, plan) * 2)
    expect(lanzarCampana(c, { ...plan, ppto: 10 }).ok).toBe(false)
    expect(lanzarCampana(c, plan).ok).toBe(true)
    p.temporada()
    expect(marcaEn(p.ctx(), 'España')).toBeGreaterThan(0)
    expect(c.m.cia.campanas[0]!.cerrada).toBeTruthy()
  })
})

describe('relaciones con organizaciones', () => {
  it('se empieza sin conocerse, las reuniones acercan y un trato pide confianza', async () => {
    const { estadoRelacion, reunirse, relacionCia, proponerTrato, firmarTrato, romperTrato, leerTrato } = await M.alianzas()
    const o = [...c.m.orgs].filter((x) => x.activa).sort((a, b) => a.prest - b.prest)[0]!
    expect(estadoRelacion(c, o.id)).toBe('desconocida')
    expect(reunirse(c, o.id).ok).toBe(true)
    expect(relacionCia(c, o.id).contacto).toBe(true)
    expect(reunirse(c, o.id).ok).toBe(false)
    relacionCia(c, o.id).v = -60
    expect(proponerTrato(c, o.id, 'conjunto').ok).toBe(false)
    Object.assign(relacionCia(c, o.id), { v: 80, conf: 80 })
    expect(leerTrato(c, o, 'promocion').saldo).toBeGreaterThan(0)
    expect(firmarTrato(c, o, 'promocion').ok).toBe(true)
    const v = relacionCia(c, o.id).v, { fiab } = c.m.cia.perfil
    expect(romperTrato(c, o.id, 'promocion').ok).toBe(true)
    expect(relacionCia(c, o.id).v).toBeLessThan(v)
    expect(c.m.cia.perfil.fiab).toBeLessThan(fiab)
  })
})

describe('consejo, cruces y dinero', () => {
  it('cada propuesta se puede aceptar o descartar y lo descartado no vuelve enseguida', async () => {
    const { aceptar, descartar, mesConsejo } = await M.consejo()
    mesConsejo(c)
    const [a] = c.m.cia.recs
    expect(a).toBeTruthy()
    expect(descartar(c, a!.id).ok).toBe(true)
    mesConsejo(c)
    expect(c.m.cia.recs.some((r) => r.id === a!.id)).toBe(false)
    const b = c.m.cia.recs[0]!
    expect(aceptar(c, b.id).ok).toBe(true)
    expect(aceptar(c, b.id).ok).toBe(false)
  })
  it('un departamento que delega actúa solo; en manual ni propone', async () => {
    const { cambiarModo } = await M.personal(), { mesConsejo } = await M.consejo()
    cambiarModo(c, 'ejecutivo', 'manual')
    mesConsejo(c)
    expect(c.m.cia.recs.filter((r) => r.depto === 'ejecutivo')).toHaveLength(0)
    expect(cambiarModo(c, 'ejecutivo', 'delega').ok).toBe(false) // no hay a quién
    const jefa = { ...c.m.cia.candidatos[0]!, id: 'jefa', depto: 'ejecutivo' as const, hab: 90, mot: 90, pot: 95 }
    c.m.cia.personal.push(jefa)
    expect(cambiarModo(c, 'ejecutivo', 'delega').ok).toBe(true)
    for (let i = 0; i < 12; i++) mesConsejo(c)
    expect(c.m.cia.personal.length).toBeGreaterThan(1)
  })
  it('un cruce explica por qué interesa, y una rivalidad interesa más que dos desconocidos', async () => {
    const { valorarCruce } = await M.cruces(), { duelo } = await import('../../src/mundo/nucleo')
    const [a, b] = [...c.gente].sort((x, y) => y.fama - x.fama).map((f) => f.id) as [string, string]
    const x = valorarCruce(c, a, b)
    expect(x.razones.length).toBeGreaterThan(0)
    const d = duelo(c.m, a, b)
    if (d) d.riv = 90
    else Object.assign(c.m.duelos, { [[a, b].sort().join('|')]: { a, b, va: 1, vb: 1, riv: 90, pol: 0, ult: -999 } })
    expect(valorarCruce(c, a, b).marketing).toBeGreaterThanOrEqual(x.marketing)
    expect(valorarCruce(c, a, 'nadie').total).toBe(0)
  })
  it('un préstamo entra, se paga en cuotas con intereses y tiene tope', async () => {
    const { pedirPrestamo, adelantarPrestamo } = await M.finanzas(), { credito, deuda } = await M.finanzas()
    expect(pedirPrestamo(c, credito(c).max * 2, 12).ok).toBe(false)
    const caja = c.empresa.money
    expect(pedirPrestamo(c, 10000, 24).ok).toBe(true)
    expect(c.empresa.money).toBe(caja + 10000)
    expect(deuda(c)).toBeGreaterThan(10000)
    const antes = deuda(c)
    p.temporada()
    expect(deuda(c)).toBeLessThan(antes)
    expect(adelantarPrestamo(p.ctx(), c.m.cia.prestamos[0]!.id).ok).toBe(true)
    expect(deuda(c)).toBe(0)
  })
})
