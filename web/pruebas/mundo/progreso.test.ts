import { beforeEach, describe, expect, it } from 'vitest'
import { registrarExterna } from '../../src/mundo/cierre'
import { aprender, cambiosDe, crecerPorTitulo, ponerAlDia } from '../../src/mundo/progreso'
import type { Ctx, Persona } from '../../src/mundo/tipos'
import { partida, type Partida } from './apoyo'

/** Competir cambia a la gente: ganar sube, perder baja, y un título se nota. */
let p: Partida, c: Ctx
const quien = (nombre: string): Persona => c.gente.find((f) => f.name === nombre)!
beforeEach(async () => { p = await partida(5, { dinero: 3e7, estrellas: 3 }); c = p.ctx() })

describe('el nivel se mueve compitiendo', () => {
  it('ganar contra pronóstico sube a uno y baja al otro, en unos pocos atributos', () => {
    const a = quien('Ibán'), b = quien('Chuty'), antes = [a.nivel, b.nivel]
    for (let i = 0; i < 4; i++) aprender(c, a, b, 'S', 0.9)
    expect(a.nivel).toBeGreaterThan(antes[0]!)
    expect(b.nivel).toBeLessThan(antes[1]!)
    expect(cambiosDe(a, c.m.carreras[a.id]!)!.nivel).toBe(a.nivel - antes[0]!)
  })
  it('un título mejora al campeón, y a quien ya está arriba le cuesta más', () => {
    const joven = quien('Ibán'), figura = quien('Chuty'), antes = [joven.nivel, figura.nivel]
    for (const f of [joven, figura]) crecerPorTitulo(c, f, c.m.carreras[f.id]!, 'S')
    const sube = [joven.nivel - antes[0]!, figura.nivel - antes[1]!]
    expect(sube[0]).toBeGreaterThanOrEqual(2)
    expect(sube[1]).toBeLessThan(sube[0]!)
  })
  it('ganar una competencia de verdad sube el nivel en el momento', () => {
    const f = quien('Ibán'), antes = f.nivel
    const k = c.m.comps.find((x) => x.enlace === 'rb_esp')!, rival = quien('Mnak')
    registrarExterna(c, k, { parts: [f.id, rival.id], bats: [{ a: f.id, b: rival.id, w: f.id, pa: 8, pb: 7, r: 'Final' }], camp: f.id, sub: rival.id, dia: 100 })
    expect(f.nivel).toBeGreaterThan(antes)
  })
  it('en una partida empezada se reconocen una sola vez los títulos que no contaron', () => {
    const f = quien('Ibán'), k = c.m.carreras[f.id]!, liga = c.m.comps.find((x) => x.pais === 'España' && x.activa)!, antes = f.nivel
    k.ref = undefined; k.ini = undefined
    k.hitos.push({ a: c.anio, d: 300, tipo: 'titulo', txt: 'Gana la liga', c: liga.id })
    ponerAlDia(c, f, k, [70, 65])
    const despues = f.nivel
    ponerAlDia(c, f, k, [1, 1])
    expect(despues).toBeGreaterThan(antes)
    expect(f.nivel).toBe(despues)
    expect(k.ini).toEqual([70, 65])
  })
  it('en una temporada se mueve la mayoría de una liga, sin vuelcos absurdos', () => {
    const antes = new Map(c.gente.map((f) => [f.id, f.nivel]))
    let liga: string[] = []
    p.temporada(['fms_espana', 'fms_argentina'], () => { const { leagues } = p.g.cur(); liga = [...leagues.fms_espana.competitors, ...leagues.fms_argentina.competitors] })
    const d = liga.flatMap((id) => { const f = p.gente().find((x) => x.id === id); return f ? [Math.abs(f.nivel - antes.get(id)!)] : [] })
    expect(d.filter((x) => x > 0).length).toBeGreaterThan(d.length * 0.6)
    expect(Math.max(...d)).toBeLessThan(14)
  }, 60_000)
})
