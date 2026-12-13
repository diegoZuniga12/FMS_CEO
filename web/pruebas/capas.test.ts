import { expect, test } from 'vitest'

const logica = import.meta.glob<string>('../src/juego/**/*.js', { query: '?raw', import: 'default', eager: true })
const todo = import.meta.glob<string>('../src/**/*.{js,ts,vue}', { query: '?raw', import: 'default', eager: true })

test('la lógica no importa pantallas ni toca la página', () => {
  const infracciones = Object.entries(logica).flatMap(([ruta, codigo]) => [
    ...(/from '[^']*pantallas\//.test(codigo) ? [`${ruta} importa pantallas`] : []),
    ...(/(?<![\w.'"-])document\.\w/.test(codigo) ? [`${ruta} usa document`] : []),
  ])
  expect(infracciones).toEqual([])
})

test('los datos solo dependen de otros datos', () => {
  const infracciones = Object.entries(logica)
    .filter(([ruta]) => ruta.includes('/juego/datos/'))
    .flatMap(([ruta, codigo]) => [...codigo.matchAll(/from '([^']+)'/g)].map((m) => [ruta, m[1]!] as const))
    .filter(([, destino]) => /\/(nucleo|simulacion|competiciones|economia|eventos|staff|redes)\//.test(destino))
  expect(infracciones).toEqual([])
})

test('todo lo que se ve lo pinta Vue: ni HTML a mano ni «onclick»', () => {
  const infracciones = Object.entries(todo)
    .filter(([, codigo]) => /\bonclick=|insertAdjacentHTML|\.(?:inner|outer)HTML\s*=(?!=)|\bv-html=/.test(codigo))
    .map(([ruta]) => ruta)
  expect(infracciones).toEqual([])
})
