/**
 * Crea original.json jugando los escenarios en el juego ORIGINAL (../../../index.html).
 * Solo hay que repetirlo si se añaden escenarios:  npm run referencia
 */
import { readFileSync, writeFileSync } from 'node:fs'
import vm from 'node:vm'
import { azar, ESCENARIOS, jugar } from '../escenarios.mjs'

const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8').replace(/\r/g, '')
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'))

/** Página de mentira: acepta cualquier cosa y no pinta nada. */
function nada() {
  const f = function () {}
  return new Proxy(f, {
    get: (_, p) => (p === Symbol.toPrimitive ? () => 0 : p === Symbol.iterator ? [][Symbol.iterator].bind([]) : p === 'value' ? 'Prueba' : p === 'length' ? 0 : nada()),
    set: () => true,
    apply: () => nada(),
    construct: () => nada(),
  })
}

function juegoOriginal(semilla) {
  const datos = new Map()
  const localStorage = { getItem: (k) => datos.get(k) ?? null, setItem: (k, v) => datos.set(k, String(v)), removeItem: (k) => datos.delete(k) }
  const ctx = vm.createContext({ document: nada(), navigator: {}, location: { protocol: 'file:' }, screen: {}, localStorage, sessionStorage: localStorage, console,
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1366, innerHeight: 768, scrollY: 0, scrollTo() {}, performance: { now: () => 0 } })
  ctx.window = ctx
  ctx.azar = azar(semilla)
  vm.runInContext('Math.random = azar; Date.now = () => 1.8e12', ctx)
  vm.runInContext(script, ctx)
  vm.runInContext('function crearPartida(){ newGame() }', ctx)
  ctx.azar = azar(semilla)
  vm.runInContext('Math.random = azar', ctx)
  return new Proxy({}, { get: (_, n) => vm.runInContext(String(n), ctx) })
}

const salida = Object.fromEntries(ESCENARIOS.map((e) => [e.nombre, jugar(juegoOriginal(e.semilla), e)]))
writeFileSync(new URL('./original.json', import.meta.url), JSON.stringify(salida, null, 1) + '\n')
for (const [n, r] of Object.entries(salida)) console.log(n, '→', r.huellas.length, 'huellas', JSON.stringify(r.temporadas.map((t) => [t.temporada, t.fase ?? t.noEmpieza, t.dinero, t.estrellas])))
