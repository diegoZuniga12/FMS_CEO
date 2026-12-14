import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from 'vitest'

const ESTILOS = join(__dirname, '../src/estilos')
/** Clases de la caja a pantalla completa: un estilo suelto con ese nombre la encoge y deja ver el juego por detrás. */
const CAJA = ['rbs', 'ko', 'fms']

const selectores = (css: string): string[] =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').split(/[{};]/).flatMap((trozo) => trozo.split(',')).map((s) => s.trim())

test.each(readdirSync(ESTILOS).filter((f) => f.endsWith('.css')))('%s no da estilo suelto a la caja de los shows', (archivo) => {
  const sueltos = CAJA.map((c) => `.${c}`)
  expect(selectores(readFileSync(join(ESTILOS, archivo), 'utf8')).filter((s) => sueltos.includes(s))).toEqual([])
})
