import { expect, test } from 'vitest'
import { cargarJuego } from './juego'

const batalla = (a: string, b: string, views: number) => ({ a, b, views, result: { winner: a, loser: b } })

test('el ranking de títulos desempata por el título más reciente y comparte puesto', async () => {
  const g = await cargarJuego()
  g.state.freestylers = ['Ana', 'Beto', 'Caro'].map((name) => ({ id: name[0]!.toLowerCase(), name }))
  g.state.seasons = ['a', 'b', 'b', 'a', 'c'].map((champion, i) => ({ number: i + 1, year: 2030 + i, intl: { champion }, leagues: {}, activeKeys: [] }))
  const intl = g.palmaresComps().find((c: { kind: string }) => c.kind === 'intl')
  expect(g.rankingTitulos(intl)).toEqual([
    { id: 'a', pos: 1, years: [2030, 2033] },
    { id: 'b', pos: 1, years: [2031, 2032] },
    { id: 'c', pos: 3, years: [2034] },
  ])
})

test('el ranking de MVPs suma puntos, mejor jornada y ligas sin tocar la lista', async () => {
  const g = await cargarJuego()
  g.state.freestylers = [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Beto' }]
  const mvp = (id: string, pts: number, key: string, j: number) => Object.freeze({ id, pts, key, year: 2030, j })
  const lista = Object.freeze([mvp('b', 25, 'fms_chile', 0), mvp('a', 10, 'fms_chile', 1), mvp('a', 18, 'fms_espana', 0)])
  expect(g.rankingMvps(lista)).toEqual([
    { id: 'a', pos: 1, n: 2, pts: 28, best: lista[2], keys: { fms_chile: 1, fms_espana: 1 } },
    { id: 'b', pos: 2, n: 1, pts: 25, best: lista[0], keys: { fms_chile: 1 } },
  ])
  expect(g.rankingMvps([])).toEqual([])
})

test('las visitas de una FMS incluyen exhibiciones y las competiciones van de más a menos vistas', async () => {
  const g = await cargarJuego()
  const sinJugar = { a: 'a', b: 'b', result: null }
  const visitas = g.seasonFMSViews({
    activeKeys: ['fms_chile'],
    leagues: { fms_chile: { rounds: [[batalla('a', 'b', 100), sinJugar]], exhib: { 0: { m: batalla('a', 'b', 30) } }, fu: { played: true, bracket: { rounds: [[batalla('a', 'b', 5)]] } } } },
    intl: { bracket: { rounds: [[batalla('a', 'b', 900)]], third: null } },
  })
  expect(visitas.map(({ key, views, n }: { key: string; views: number; n: number }) => [key, views, n])).toEqual([
    [g.INTL.key, 900, 1], ['fms_chile', 130, 2], ['fu_fms_chile', 5, 1],
  ])
})
