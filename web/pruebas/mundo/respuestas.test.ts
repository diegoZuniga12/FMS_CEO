import { beforeEach, describe, expect, it } from 'vitest'
import type { Contrato, Ctx, Propuesta } from '../../src/mundo/tipos'
import { partida } from './apoyo'

/** Lo que pasa al contestar a cada propuesta, y las decisiones menos habituales con tu gente. */
let c: Ctx
beforeEach(async () => { c = (await partida(23, { dinero: 2e6 })).ctx() })

const contratos = () => import('../../src/mundo/contratos'), compania = () => import('../../src/mundo/compania'), personal = () => import('../../src/mundo/personal')
/** Firma a alguien humilde y devuelve su contrato. */
async function representado(): Promise<Contrato> {
  const { ofertaBase, ofrecer } = await contratos()
  const f = c.gente.filter((x) => !x.exclusivo && !c.m.carreras[x.id]!.rep_org).sort((a, b) => a.fama - b.fama)[0]!
  ofrecer(c, f.id, { ...ofertaBase(c, f.id, 'desarrollo'), mensual: 2500, parte: 0.1 })
  return c.m.cia.contratos[0]!
}
async function responder(tipo: Propuesta['tipo'], d: Propuesta['d'], si: boolean): Promise<{ ok: boolean; txt: string }> {
  const { proponer } = await contratos(), { responderPropuesta } = await compania()
  c.m.cia.bandeja = []
  proponer(c, { tipo, titulo: 'Prueba', txt: 'Prueba', d })
  const r = responderPropuesta(c, c.m.cia.bandeja[0]!.id, si)
  expect(c.m.cia.bandeja).toHaveLength(0)
  return r
}

describe('propuestas sobre tus representados', () => {
  it('invitación: si va, cobras, se cansa y la organización lo agradece; si no, se queda con las ganas', async () => {
    const x = await representado(), o = c.m.orgs.find((y) => y.activa)!, k = c.m.carreras[x.f]!
    k.fat = 10
    const caja = c.empresa.money, rel = c.m.cia.rel[o.id]?.v ?? 0
    expect((await responder('invitacion', { f: x.f, k: x.id, o: o.id, monto: 5000 }, true)).ok).toBe(true)
    expect(c.empresa.money).toBeGreaterThan(caja)
    expect(k.fat).toBeGreaterThan(10)
    expect(x.hechas).toBe(1)
    expect(c.m.cia.rel[o.id]!.v).toBeGreaterThan(rel)
    const sat = x.sat
    await responder('invitacion', { f: x.f, k: x.id, o: o.id, monto: 5000 }, false)
    expect(x.sat).toBeLessThan(sat)
  })
  it('aumento: pagarlo le contenta, negarlo le enfada', async () => {
    const x = await representado(), sat = x.sat
    await responder('aumento', { k: x.id, f: x.f, monto: 3300 }, true)
    expect(x.mensual).toBe(3300)
    expect(x.sat).toBeGreaterThan(sat)
    const contento = x.sat
    await responder('aumento', { k: x.id, f: x.f, monto: 9000 }, false)
    expect(x.mensual).toBe(3300)
    expect(x.sat).toBeLessThan(contento)
  })
  it('renovación: alarga el contrato, o lo deja morir', async () => {
    const x = await representado(), hasta = x.hasta
    x.sat = 100
    const r = await responder('renovacion', { k: x.id, f: x.f }, true)
    if (r.ok) expect(x.hasta).toBeGreaterThan(hasta)
    else expect(x.renueva).toBe(false)
    await responder('renovacion', { k: x.id, f: x.f }, false)
    expect(x.renueva).toBe(false)
  })
  it('tanteo: vender trae dinero y cambia de agencia', async () => {
    const x = await representado(), o = c.m.orgs.find((y) => y.activa)!
    const caja = c.empresa.money, suya = o.caja
    await responder('tanteo', { k: x.id, f: x.f, o: o.id, monto: 8000 }, false)
    expect(c.m.cia.contratos).toHaveLength(1)
    expect((await responder('tanteo', { k: x.id, f: x.f, o: o.id, monto: 8000 }, true)).ok).toBe(true)
    expect(c.empresa.money).toBe(caja + 8000)
    expect(o.caja).toBe(suya - 8000)
    expect(c.m.cia.contratos).toHaveLength(0)
    expect(c.m.carreras[x.f]!.rep_org!.org).toBe(o.id)
    expect(o.talento).toContain(x.f)
  })
  it('una organización que ya cerró no puede comprar a nadie', async () => {
    const x = await representado(), o = c.m.orgs.find((y) => y.activa)!
    o.activa = false
    expect((await responder('tanteo', { k: x.id, f: x.f, o: o.id, monto: 8000 }, true)).ok).toBe(false)
    expect(c.m.cia.contratos).toHaveLength(1)
  })
  it('si el contrato ya no existe, ninguna propuesta hace nada', async () => {
    const caja = c.empresa.money, f = c.gente[0]!.id
    for (const tipo of ['invitacion', 'aumento', 'tanteo'] as const) expect((await responder(tipo, { k: 'nada', f, o: c.m.orgs[0]!.id, monto: 5000 }, true)).ok).toBe(false)
    expect(c.empresa.money).toBe(caja)
  })
})

describe('organizaciones que escriben', () => {
  it('alianza: rechazarla enfría la relación; dejarla caducar también', async () => {
    const { proponer } = await contratos(), { diaCompania } = await compania()
    const o = c.m.orgs.find((y) => y.activa)!, r = () => c.m.cia.rel[o.id]!.v
    const antes = c.m.cia.rel[o.id]?.v ?? 0
    await responder('alianza', { o: o.id, trato: 'promocion' }, false)
    const medio = r()
    expect(medio).toBeLessThan(antes)
    proponer(c, { tipo: 'alianza', titulo: 'x', txt: 'x', d: { o: o.id, trato: 'promocion' } }, 0)
    diaCompania(c)
    expect(c.m.cia.bandeja).toHaveLength(0)
    expect(r()).toBeLessThan(medio)
  })
})

describe('quitarle alguien a una agencia', () => {
  it('se paga el rescate, la agencia lo cobra y se enfada', async () => {
    const { ofertaBase, ofrecer } = await contratos()
    const f = c.gente.filter((x) => c.m.carreras[x.id]!.rep_org && !x.exclusivo).sort((a, b) => a.fama - b.fama)[0]!
    const o = c.m.orgs.find((y) => y.id === c.m.carreras[f.id]!.rep_org!.org)!
    c.m.cia.rel[o.id] = { ...c.m.cia.rel[o.id]!, v: 10 }
    c.m.cia.prest = 90
    const caja = o.caja, agr = c.m.cia.perfil.agr
    expect(ofrecer(c, f.id, { ...ofertaBase(c, f.id, 'desarrollo'), mensual: 20000, parte: 0 }).r).toBe('acepta')
    expect(o.caja).toBeGreaterThan(caja)
    expect(o.talento).not.toContain(f.id)
    expect(c.m.cia.perfil.agr).toBeGreaterThan(agr)
    expect(c.m.cia.rel[o.id]!.v).toBeLessThan(10)
  })
})

describe('carrera del equipo', () => {
  it('un curso mejora a la persona y mientras dura no puede hacer otro', async () => {
    const { contratar, formar, semanaPersonal } = await personal()
    const e = c.m.cia.candidatos.find((x) => x.rep <= c.m.cia.prest + 55 && x.hab < x.pot - 4)!
    contratar(c, e.id)
    const yo = c.m.cia.personal[0]!, hab = yo.hab
    expect(formar(c, yo.id).ok).toBe(true)
    expect(formar(c, yo.id).ok).toBe(false)
    yo.formacion = 1
    semanaPersonal(c)
    expect(yo.formacion).toBeUndefined()
    expect(yo.hab).toBeGreaterThan(hab)
    expect(yo.hab).toBeLessThanOrEqual(yo.pot)
  })
  it('ascender pide experiencia y nivel, y sube el sueldo', async () => {
    const { contratar, ascender } = await personal()
    const e = c.m.cia.candidatos.find((x) => x.rep <= c.m.cia.prest + 55 && x.puesto === 'asistente') ?? c.m.cia.candidatos.find((x) => x.rep <= c.m.cia.prest + 55)!
    contratar(c, e.id)
    const yo = c.m.cia.personal[0]!
    yo.exp = 0
    expect(ascender(c, yo.id).ok).toBe(false)
    Object.assign(yo, { exp: 40, hab: 95, pot: 96 })
    const { salario, puesto } = yo
    expect(ascender(c, yo.id).ok).toBe(true)
    expect(yo.puesto).not.toBe(puesto)
    expect(yo.salario).toBeGreaterThan(salario)
  })
})
