import { beforeEach, describe, expect, it } from 'vitest'
import { nombreInteres, valorarCruce, valorarJornada, type ValorCruce } from '../../src/mundo/cruces'
import { claveDuelo, hoy } from '../../src/mundo/nucleo'
import { P } from '../../src/mundo/parametros'
import type { Ctx, Duelo } from '../../src/mundo/tipos'
import { partida, type Partida } from './apoyo'

/** El interés de un cruce es una cuenta que se puede leer, y mueve el público de verdad. */
let p: Partida, c: Ctx
const id = (nombre: string): string => c.gente.find((f) => f.name === nombre)!.id
const puntos = (x: ValorCruce, nombre: string): number => x.partes.find((y) => y.nombre === nombre)!.v
const conHistoria = (a: string, b: string, d: Partial<Duelo>): void => { c.m.duelos[claveDuelo(a, b)] = { a, b, va: 1, vb: 1, riv: 0, ult: -999, ...d } }
beforeEach(async () => { p = await partida(5, { dinero: 3e7, estrellas: 3 }); c = p.ctx() })

describe('interés de un cruce', () => {
  it('es la suma exacta de sus partes y los máximos suman 100', () => {
    const x = valorarCruce(c, id('Chuty'), id('Mnak'))
    expect(Object.values(P.cruces.max).reduce((a, n) => a + n, 0)).toBe(100)
    expect(x.partes.reduce((a, y) => a + y.v, 0)).toBe(x.total)
    expect(x.partes.every((y) => y.txt && y.v >= 0 && y.v <= y.max)).toBe(true)
    expect(valorarCruce(c, id('Chuty'), 'nadie').total).toBe(0)
  })
  it('da igual el orden, y dos figuras interesan mucho más que dos desconocidos', () => {
    const [a, b] = [id('Chuty'), id('Gazir')], flojos = [...c.gente].sort((x, y) => x.fama - y.fama)
    expect(valorarCruce(c, a, b).total).toBe(valorarCruce(c, b, a).total)
    expect(valorarCruce(c, a, b).total).toBeGreaterThan(valorarCruce(c, flojos[0]!.id, flojos[1]!.id).total + 25)
  })
  it('los títulos cuentan, y llegar como campeón vigente también', () => {
    const [a, b] = [id('Chuty'), id('Mnak')], k = c.m.comps.find((x) => x.enlace === 'fms_espana')!, antes = valorarCruce(c, a, b)
    c.m.carreras[b]!.hitos.push({ a: c.anio, d: 1, tipo: 'titulo', txt: 'Gana la liga', c: k.id, peso: 14 })
    const titulo = valorarCruce(c, a, b)
    expect(puntos(titulo, 'Palmarés')).toBeGreaterThan(puntos(antes, 'Palmarés'))
    k.activa = true
    k.hist.push({ a: c.anio, camp: b, prest: 50, pop: 50, asist: 0, saldo: 0, nota: 7, ciudad: 'Madrid', tier: k.tier })
    const vigente = valorarCruce(c, a, b)
    expect(puntos(vigente, 'Palmarés')).toBeGreaterThan(puntos(titulo, 'Palmarés'))
    expect(vigente.partes.find((x) => x.nombre === 'Palmarés')!.txt).toContain(k.nombre)
  })
  it('una rivalidad suma, y repetirlo enseguida la deja a cero', () => {
    const [a, b] = [id('Chuty'), id('Gazir')], nuevo = puntos(valorarCruce(c, a, b), 'Historia')
    conHistoria(a, b, { riv: 90, tipo: 'clasico' })
    expect(puntos(valorarCruce(c, a, b), 'Historia')).toBeGreaterThan(nuevo)
    conHistoria(a, b, { riv: 90, tipo: 'clasico', ult: hoy(c) - 20 })
    expect(puntos(valorarCruce(c, a, b), 'Historia')).toBe(0)
  })
  it('lo que se juegan crece al final de la liga y depende de la tabla', () => {
    const orden = [...c.gente].slice(0, 10).map((f) => f.id), juego = (x: number, y: number, avance: number): number => puntos(valorarCruce(c, orden[x]!, orden[y]!, { orden, avance }), 'En juego')
    expect(juego(0, 1, 0)).toBe(0)
    expect(juego(0, 1, 1)).toBe(P.cruces.max.enJuego)
    expect(juego(0, 1, 1)).toBeGreaterThan(juego(0, 1, 0.5))
    expect(juego(8, 9, 1)).toBeGreaterThan(juego(3, 8, 1))
  })
  it('cada número tiene su palabra', () => {
    expect([90, 70, 55, 45, 30, 5].map(nombreInteres)).toEqual(['Histórico', 'Estelar', 'Muy bueno', 'Bueno', 'Normal', 'Flojo'])
  })
})

describe('una jornada con buenos cruces trae más público', () => {
  it('la taquilla se compara con lo normal en la liga, y cada batalla con las demás', () => {
    const orden = [...c.gente].filter((f) => f.country === 'España').sort((a, b) => b.fama - a.fama).slice(0, 10).map((f) => f.id)
    const todos = orden.flatMap((a, i) => orden.slice(i + 1).map((b) => valorarCruce(c, a, b))).sort((a, b) => b.total - a.total), tabla = { orden, avance: 0 }
    const par = (x: ValorCruce): readonly [string, string] => [x.a, x.b]
    expect(valorarJornada(c, [par(todos[0]!)], tabla).taquilla).toBeGreaterThan(1)
    expect(valorarJornada(c, [par(todos.at(-1)!)], tabla).taquilla).toBeLessThan(1)
    const [mejor, aplazada, peor] = valorarJornada(c, [par(todos[0]!), null, par(todos.at(-1)!)], tabla).visitas as [number, number, number]
    expect(mejor).toBeGreaterThan(peor)
    expect(aplazada).toBe(1)
    expect(valorarJornada(c, [], tabla)).toEqual({ interes: 0, taquilla: 1, visitas: [] })
  })
  it('cada jornada jugada guarda su interés', () => {
    let vistos: number[] = []
    p.temporada(['fms_espana'], () => { vistos = p.g.cur().leagues.fms_espana.interes ?? [] })
    expect(vistos).toHaveLength(9)
    expect(vistos.every((x) => x > 20 && x <= 100)).toBe(true)
  }, 60_000)
})
