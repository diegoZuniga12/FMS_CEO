import { expect, test } from 'vitest'
import { desdeNoticia } from '../src/componentes/comunes/texto-rico'
import { partirTuit } from '../src/componentes/redes/tuit'
import { veredictoCruces, veredictoLineUp } from '../src/componentes/redes/veredictos'

test('en los tuits se marcan las @menciones y las #etiquetas', () => {
  expect(partirTuit('@uno y #Dos2, pero no a@b')).toEqual([
    { texto: '@uno', mencion: true }, { texto: ' y ', mencion: false }, { texto: '#Dos2', mencion: true }, { texto: ', pero no a@b', mencion: false },
  ])
  expect(partirTuit('nada')).toEqual([{ texto: 'nada', mencion: false }])
})

test('las noticias guardadas conservan sus negritas y nada más', () => {
  expect(desdeNoticia('🏆 <b>Aczino</b> gana a <i>X</i>')).toEqual(['🏆 ', { texto: 'Aczino' }, ' gana a <i>X</i>'])
})

test('la reacción depende de cuánto cambia', () => {
  expect([6, 1, 0, -5, -6].map((d) => veredictoLineUp(d, false).texto)).toEqual([
    '🔥 La comunidad está encantada', '👍 Buena acogida', '🤷 Opiniones divididas', '👎 Hay quejas', '💢 La comunidad está indignada',
  ])
  expect(veredictoLineUp(3, true)).toMatchObject({ de: 'Visitas del Internacional', sufijo: '%' })
  expect([4, 1, 0, -1].map((d) => veredictoCruces(d).texto)).toEqual(['🔥 Hay ganas de jornada', '👍 Buenos cruces', '🤷 Opiniones divididas', '👎 Quejas en redes'])
})
