import { tintaSobre } from '../src/componentes/comunes/color-liga'
import { describe, expect, test } from 'vitest'
import { marcaDe } from '../src/iconos/apartados'
import { dineroCorto } from '../src/vue/dinero'

describe('icono de cada apartado', () => {
  test.each([
    ['Patrocinadores', 'dinero'], ['Cuentas de este año', 'dinero'], ['Entra en 2028', 'dinero'],
    ['Clasificación', 'competir'], ['Calendario', 'competir'], ['Tus ligas y plantillas', 'competir'],
    ['Plantilla', 'gente'], ['Buscar talento', 'gente'], ['Estilo', 'gente'],
    ['Noticias', 'medios'], ['Reglas de la temporada', 'gestion'],
  ])('%s es de %s', (titulo, tono) => expect(marcaDe(titulo).tono).toBe(tono))

  test('un título que no conoce también tiene icono', () => {
    expect(marcaDe('Cualquier otra cosa')).toMatchObject({ tono: 'gestion' })
  })
})

describe('cifras cortas de dinero', () => {
  test('cada tamaño con su unidad', () => {
    expect([850, 61_800, 2_900_000].map((n) => dineroCorto(n))).toEqual(['850 €', '61,8 K€', '2,9 M€'])
  })
  test('en negativo se nota el signo', () => expect(dineroCorto(-2_100_000)).toMatch(/^[−-]2,1 M€$/))
})

describe('letra sobre el color de una liga', () => {
  test.each([['#B8932A', '#14110a'], ['#00B8D4', '#14110a'], ['#e2101f', '#ffffff'], ['#1A3FA0', '#ffffff'], ['#8E44FF', '#ffffff']])('sobre %s va %s', (fondo, letra) => {
    expect(tintaSobre(fondo)).toBe(letra)
  })

  test('sin un color reconocible se queda en blanco', () => {
    expect(tintaSobre('color-mix(in srgb, red, blue)')).toBe('#ffffff')
  })
})
