import { campana, conPeso, elegir, entero, entre, lim, mezclar, prob } from './azar'
import { asentarFama, crearNuevo, evolucionar, nombreNuevo, nuevaTemporada, podriaVolver, probRetiro, retirar, type CambioAnual } from './carreras'
import { mercadoDe } from './datos/ciudades'
import { FUENTES, OFICIOS, type Fuente } from './datos/textos'
import { activos, dueloSeguro, edad, hito, noticia } from './nucleo'
import { anioMusica } from './musica'
import { P } from './parametros'
import { apuntarReferencia } from './progreso'
import type { Carrera, Ctx, Empleado, Persona } from './tipos'

/** El paso del tiempo para las personas: crecen, caen, lo dejan, vuelven y llega gente nueva. */
export function cerrarCarreras(c: Ctx): CambioAnual[] {
  return activos(c).map(({ f, k }) => {
    // el motor de siempre mueve el nivel al azar al acabar la temporada: aquí manda la carrera
    f.nivel = k.sync
    anioMusica(c, f, k)
    apuntarReferencia(c, k)
    const cambio = evolucionar(c, f, k)
    asentarFama(c, f, k)
    k.anios.push([c.anio, f.nivel, f.fama, k.t.b, k.t.v, k.t.ti, k.elo])
    if (k.anios.length > 30) k.anios.shift()
    k.elo = Math.round(k.elo + (1000 + (f.nivel - 45) * 12 - k.elo) * 0.12)
    return cambio
  })
}

/** Quién lo deja este año. Se mira a todo el mundo, pero nunca se va media escena de golpe. */
export function retiradas(c: Ctx): { f: Persona; k: Carrera }[] {
  const tope = Math.round(c.gente.length * 0.11)
  const fuera = mezclar(c.m, activos(c)).filter(({ f, k }) => k.ult >= 0 && prob(c.m, probRetiro(f, k, c.anio))).slice(0, tope)
  for (const { f, k } of fuera) {
    retirar(c, f, k)
    c.gente.splice(c.gente.indexOf(f), 1)
    c.retirados.push(f)
    segundaCarrera(c, f, k)
  }
  return fuera
}
/** La retirada no borra a nadie: cada oficio tiene consecuencias en el mundo. */
function segundaCarrera(c: Ctx, f: Persona, k: Carrera): void {
  const { m } = c
  const r = k.retiro!
  if (r.oficio === 'juez') {
    m.jueces.push({ id: c.nuevoId('j'), nombre: f.name, pais: mercadoDe(f.country), exp: 12, rep: Math.round(k.rep * 0.8 + 12), cons: Math.round(40 + k.at.consistencia * 0.45), gustos: f.style ? [f.style] : [], costo: Math.round(180 + f.fama * 9), pol: 0, deFs: f.id })
    if (m.jueces.length > 110) m.jueces.splice(m.jueces.findIndex((j) => j.deFs && j.rep < 55), 1)
  }
  if (r.oficio === 'streamer' && f.fama > 60 && m.streamers.length < 16) {
    m.streamers.push({ id: c.nuevoId('s'), nombre: f.name, pais: mercadoDe(f.country), aud: Math.round((f.fama / 100) ** 3 * 280), crec: 2, contenido: elegir(m, ['analisis', 'reaccion', 'humor', 'polemica'] as const), per: k.per === 'rebelde' ? 'provocador' : k.per === 'purista' ? 'critico' : 'neutral', cred: Math.round(50 + k.rep * 0.35), conoc: Math.round(70 + k.exp * 0.25), gustos: f.style ? [f.style] : [], op: {}, racha: 0, deFs: f.id })
    r.donde = 'Su propio canal'
  }
  const puesto = ({ entrenador: ['deportivo', 'Entrenador técnico'], ojeador: ['talento', 'Ojeo'], manager: ['talento', 'Negociación'], empleado: ['marketing', 'Marca'] } as const)[r.oficio as 'entrenador' | 'ojeador' | 'manager' | 'empleado']
  if (puesto && m.cia.candidatos.length < P.compania.candidatos + 4) {
    const hab = Math.round(lim(34 + k.exp * 0.35 + k.rep * 0.12, 30, 78))
    const e: Empleado = { id: c.nuevoId('e'), nombre: f.name, pais: f.country, depto: puesto[0], puesto: 'asistente', hab, pot: lim(hab + entero(m, 8, 22)), exp: 0, salario: 9000 + hab * 130, mot: 75, rep: k.rep, carga: 0, rend: 50, esp: puesto[1], desde: 0, deFs: f.id, fallos: 0 }
    m.cia.candidatos.unshift(e)
  }
}
/** Se retiró hace poco, sigue siendo joven y echa de menos competir. */
export function regresos(c: Ctx): void {
  for (const f of [...c.retirados]) {
    const k = c.m.carreras[f.id]
    if (!k || !podriaVolver(f, k, c.anio) || !prob(c.m, 0.035)) continue
    k.retiro = undefined
    f.retirado = undefined
    k.mot = 85; k.forma = 42; k.pts = 0
    c.retirados.splice(c.retirados.indexOf(f), 1)
    c.gente.push(f)
    hito(c, k, 'regreso', 'Vuelve a competir')
    noticia(c, 'talento', f.fama > 78 ? 3 : 2, `${f.name} vuelve a las batallas.`, { f: f.id })
  }
}

const PESO_FUENTE: [Fuente, number][] = [['plaza', 30], ['circuito', 24], ['regional', 18], ['redes', 16], ['evento', 12]]
/** Llega gente nueva de donde hay escena y hace falta relevo. No todos serán buenos. */
export function debuts(c: Ctx, estilos: readonly string[]): number {
  const { m } = c
  const B = P.poblacion
  const objetivo = Object.values(m.cuotas).reduce((a, x) => a + x, 0) || B.objetivo
  const n = Math.round(lim((objetivo - c.gente.length) * 0.55 + entre(m, 8, 16), B.debutsMin, B.debutsMax))
  const hay = new Map<string, number>()
  for (const f of c.gente) hay.set(f.country, (hay.get(f.country) ?? 0) + 1)
  const usados = new Set([...c.gente, ...c.retirados].map((f) => f.name.toLowerCase()))
  const paises = Object.keys(m.cuotas)
  let mejor: { f: Persona; k: Carrera } | undefined
  for (let i = 0; i < n; i++) {
    const pais = conPeso(m, paises, (p) => Math.max(0.35, m.cuotas[p]! - (hay.get(p) ?? 0)) * (0.6 + (m.mercados.find((x) => x.pais === mercadoDe(p))?.interes ?? 40) / 90))
    const nuevo = crearNuevo(c, { pais, estilo: elegir(m, estilos), fuente: conPeso(m, PESO_FUENTE, (x) => x[1])[0], nombre: nombreNuevo(m, usados) })
    hay.set(pais, (hay.get(pais) ?? 0) + 1)
    m.carreras[nuevo.f.id] = nuevo.k
    c.gente.push(nuevo.f)
    if (!mejor || nuevo.k.pot + nuevo.f.nivel > mejor.k.pot + mejor.f.nivel) mejor = nuevo
  }
  if (mejor) noticia(c, 'talento', 2, `En las ${mejor.k.origen === FUENTES.redes ? 'redes' : 'plazas'} de ${mejor.f.country} ya se habla de ${mejor.f.name}, de ${edad(mejor.k, c.anio)} años.`, { f: mejor.f.id })
  return n
}

/** Relaciones que nacen fuera del escenario: amistades y veteranos que enseñan a quien empieza. */
export function nuevasRelaciones(c: Ctx): void {
  const { m } = c
  const todos = activos(c)
  for (let i = 0; i < 14; i++) {
    const a = elegir(m, todos)
    const paisanos = todos.filter((x) => x.f.id !== a.f.id && x.f.country === a.f.country)
    if (!paisanos.length) continue
    const b = elegir(m, paisanos)
    const d = dueloSeguro(m, a.f.id, b.f.id)
    if (d.tipo && d.tipo !== 'respeto') continue
    const años = Math.abs(edad(a.k, c.anio) - edad(b.k, c.anio))
    const [mayor, joven] = edad(a.k, c.anio) > edad(b.k, c.anio) ? [a, b] : [b, a]
    if (años >= 8 && mayor.k.exp > 55 && joven.f.nivel < mayor.f.nivel) {
      d.tipo = 'mentor'
      joven.k.pot = lim(joven.k.pot + 1.5, 0, 97)
      joven.k.mot = lim(joven.k.mot + 6)
      if (mayor.f.fama > 78) noticia(c, 'talento', 1, `${mayor.f.name} apadrina a ${joven.f.name}.`, { f: joven.f.id })
    } else if (d.riv < 20) d.tipo = 'amigos'
  }
}
/** Las rivalidades se enfrían si no se alimentan, y los cruces sin historia se olvidan. */
export function enfriarRivalidades(c: Ctx): void {
  const viejo = (c.anio - 3) * 366
  for (const [clave, d] of Object.entries(c.m.duelos)) {
    d.riv = Math.round(d.riv * 0.84)
    const fuera = !!c.m.carreras[d.a]?.retiro || !!c.m.carreras[d.b]?.retiro
    if ((d.va + d.vb <= 1 && d.riv < 12 && !d.tipo && d.ult < viejo) || (fuera && d.va + d.vb < 4 && d.riv < 25)) delete c.m.duelos[clave]
    else if (d.tipo === 'rivales' && d.riv < 18) d.tipo = d.va + d.vb >= 3 ? 'respeto' : undefined
  }
}
export function empezarTemporada(c: Ctx): void {
  for (const { k } of activos(c)) { k.t = nuevaTemporada(); k.fat = lim(k.fat * 0.25); k.mot = lim(k.mot + 3 + campana(c.m) * 3); k.forma = lim(k.forma * 0.55 + 24) }
}
export const describirOficio = (k: Carrera): string => (k.retiro ? OFICIOS[k.retiro.oficio] : '')
