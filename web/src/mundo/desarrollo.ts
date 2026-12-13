import { campana, conPeso, elegir, entre, lim, mezclar, prob } from './azar'
import { crearNuevo, mejorar, nombreNuevo } from './carreras'
import { mercadoDe } from './datos/ciudades'
import { FUENTES, NOMBRE_ATRIBUTO, type Fuente } from './datos/textos'
import { alcanza, pagar } from './finanzas'
import { activos, bien, dinero, edad, fallo, hoy, noticia } from './nucleo'
import { PROGRAMAS } from './parametros'
import { capacidad } from './personal'
import { moverFama, moverHype } from './registro'
import type { Atributo, Ctx, Informe, Programa, Resultado, TipoPrograma } from './tipos'

/* ---------- programas de formación ---------- */
export const CALIDADES = { 1: { nombre: 'Básico', costo: 0.6, efecto: 0.65 }, 2: { nombre: 'Profesional', costo: 1, efecto: 1 }, 3: { nombre: 'De élite', costo: 2.3, efecto: 1.5 } } as const
export const costoPrograma = (t: TipoPrograma, q: 1 | 2 | 3): number => Math.round((PROGRAMAS[t].costo * CALIDADES[q].costo) / 50) * 50
/** Lo que puede pasar, para enseñarlo antes de pagar. */
export function expectativa(c: Ctx, id: string, t: TipoPrograma, q: 1 | 2 | 3): { min: number; max: number; nota: string } {
  const f = c.persona(id), k = c.m.carreras[id]
  if (!f || !k) return { min: 0, max: 0, nota: '' }
  const base = efectoBase(c, id, q)
  const peso = Object.values(PROGRAMAS[t].sube).reduce<number>((a, x) => a + (x ?? 0), 0)
  const joven = edad(k, c.anio) <= 24
  return { min: Math.max(0, Math.round(base * 0.3 * peso * 10) / 10), max: Math.round(base * 1.6 * peso * 10) / 10, nota: k.mot < 45 ? 'Con la motivación tan baja puede no servir de nada.' : joven ? 'Está en la mejor edad para aprender.' : 'A su edad se nota menos.' }
}
function efectoBase(c: Ctx, id: string, q: 1 | 2 | 3): number {
  const k = c.m.carreras[id]!, f = c.persona(id)!
  const margen = lim((k.pot - f.nivel) / 14, 0.12, 1.3)
  const tecnico = 0.65 + capacidad(c, 'deportivo') / 130
  return 3.1 * CALIDADES[q].efecto * margen * (0.4 + k.mot / 125) * tecnico
}
export function iniciarPrograma(c: Ctx, id: string, t: TipoPrograma, q: 1 | 2 | 3): Resultado {
  const { cia } = c.m
  const f = c.persona(id)
  const x = cia.contratos.find((y) => y.f === id)
  if (!f || !x) return fallo('Solo puedes formar a gente con contrato contigo.')
  if (cia.programas.filter((p) => p.f === id).length >= 2) return fallo(`${f.name} ya está con dos programas a la vez.`)
  if (cia.programas.some((p) => p.f === id && p.tipo === t)) return fallo(`${f.name} ya está haciendo ese programa.`)
  const costo = costoPrograma(t, q)
  if (!alcanza(c, costo)) return fallo(`Cuesta ${dinero(costo)} y no llegas.`)
  pagar(c, 'formacion', costo)
  x.invertido += costo
  x.sat = lim(x.sat + 4)
  const coach = cia.personal.filter((e) => e.depto === 'deportivo').sort((a, b) => b.hab - a.hab)[0]
  cia.programas.push({ id: c.nuevoId('g'), f: id, tipo: t, calidad: q, inicio: hoy(c), fin: hoy(c) + PROGRAMAS[t].semanas * 7, costo, entrenador: coach?.nombre, avance: 0 })
  return bien(`${f.name} empieza ${PROGRAMAS[t].nombre.toLowerCase()}: ${PROGRAMAS[t].semanas} semanas, ${dinero(costo)}.`)
}
export function semanaProgramas(c: Ctx): void {
  const { cia } = c.m
  for (const p of [...cia.programas]) {
    p.avance = lim(p.avance + 1 / PROGRAMAS[p.tipo].semanas, 0, 1)
    if (p.fin > hoy(c) && p.avance < 0.999) continue
    cia.programas = cia.programas.filter((x) => x !== p)
    terminar(c, p)
  }
}
function terminar(c: Ctx, p: Programa): void {
  const f = c.persona(p.f), k = c.m.carreras[p.f]
  if (!f || !k || k.retiro) return
  const G = PROGRAMAS[p.tipo]
  // el resultado nunca está garantizado: a veces no cuaja y a veces sale redondo
  const suerte = lim(0.95 + campana(c.m) * 0.42, 0, 2)
  const base = efectoBase(c, p.f, p.calidad) * suerte * p.avance
  const antes = f.nivel
  mejorar(f, k, Object.fromEntries(Object.entries(G.sube).map(([a, x]) => [a, base * (x ?? 0)])) as Partial<Record<Atributo, number>>)
  const E = CALIDADES[p.calidad].efecto * suerte
  if (G.extra === 'fama') { moverFama(c, f, 1.8 * E); moverHype(f, 6 * E) }
  if (G.extra === 'rep') k.rep = lim(k.rep + 4 * E)
  if (G.extra === 'conf') k.conf = lim(k.conf + 10 * E)
  if (G.extra === 'musica') { k.musica.n = lim(k.musica.n + 9 * E); k.musica.foco = lim(k.musica.foco + 6) }
  const como = suerte < 0.45 ? 'apenas se nota' : suerte > 1.4 ? 'con un resultado excelente' : 'y mejora'
  noticia(c, 'empresa', 1, `${f.name} termina el programa de ${G.nombre.toLowerCase()}, ${como}${f.nivel !== antes ? ` (nivel ${antes} → ${f.nivel})` : ''}.`, { f: f.id })
  if (suerte > 0.9) c.m.cia.perfil.cantera = lim(c.m.cia.perfil.cantera + 0.8)
}

/* ---------- ojeo ---------- */
export const DATOS_FUENTE: Record<Fuente, { costo: number; semanas: number; novato: number; txt: string }> = {
  plaza: { costo: 900, semanas: 3, novato: 0.5, txt: 'Barato. Salen desconocidos con mucho margen.' }, regional: { costo: 1500, semanas: 4, novato: 0.28, txt: 'Gente con algo de rodaje.' }, redes: { costo: 700, semanas: 2, novato: 0.34, txt: 'Rápido, pero los informes fallan más.' },
  evento: { costo: 1700, semanas: 4, novato: 0.2, txt: 'Nivel contrastado en directo.' }, contacto: { costo: 2400, semanas: 3, novato: 0.1, txt: 'Informes fiables de gente ya conocida.' }, circuito: { costo: 1300, semanas: 5, novato: 0.25, txt: 'Mucha gente vista, resultados medios.' },
}
const PRECISION: Record<Fuente, number> = { plaza: 0, regional: 6, redes: -10, evento: 10, contacto: 20, circuito: 4 }
export function enviarOjeo(c: Ctx, pais: string, fuente: Fuente): Resultado {
  const { cia } = c.m
  const max = 1 + Math.floor(capacidad(c, 'talento') / 30)
  if (cia.ojeos.length >= max) return fallo(`Tu equipo de talento solo puede llevar ${max} búsqueda${max === 1 ? '' : 's'} a la vez.`)
  const D = DATOS_FUENTE[fuente]
  if (!alcanza(c, D.costo)) return fallo('No hay dinero para el viaje.')
  pagar(c, 'ojeo', D.costo)
  cia.ojeos.push({ id: c.nuevoId('q'), pais, fuente, fin: hoy(c) + D.semanas * 7, costo: D.costo })
  return bien(`Búsqueda en ${FUENTES[fuente]} de ${pais}: tendrás informes en ${D.semanas} semanas.`)
}
/** Un informe nunca es exacto: cuanto mejor el equipo y la fuente, más estrecho el margen. */
export function informar(c: Ctx, id: string, fuente: Fuente | 'equipo'): Informe | null {
  const f = c.persona(id), k = c.m.carreras[id]
  if (!f || !k) return null
  const fiab = Math.round(lim(28 + capacidad(c, 'talento') * 0.4 + capacidad(c, 'datos') * 0.15 + (fuente === 'equipo' ? 6 : PRECISION[fuente]) + entre(c.m, -6, 6), 15, 96))
  const ancho = (100 - fiab) / 5.5
  const centro = k.pot + campana(c.m) * ancho * 0.55
  const punto = Object.entries(k.at).sort((a, b) => b[1] - a[1])
  const informe: Informe = { f: id, nivel: [Math.round(lim(f.nivel - ancho / 4)), Math.round(lim(f.nivel + ancho / 4))], pot: [Math.round(lim(Math.max(f.nivel, centro - ancho / 1.6))), Math.round(lim(Math.max(f.nivel + 1, centro + ancho / 1.6), 0, 99))], fiab, abs: hoy(c), fuente: fuente === 'equipo' ? 'tu equipo' : FUENTES[fuente], nota: `Destaca en ${NOMBRE_ATRIBUTO[punto[0]![0] as Atributo].toLowerCase()} y le falta ${NOMBRE_ATRIBUTO[punto.at(-1)![0] as Atributo].toLowerCase()}${k.mot < 45 ? '. Ojo con la motivación' : ''}` }
  const { cia } = c.m
  cia.informes = [informe, ...cia.informes.filter((x) => x.f !== id)].slice(0, 60)
  return informe
}
export function semanaOjeo(c: Ctx): void {
  const { cia } = c.m
  for (const o of [...cia.ojeos]) {
    if (o.fin > hoy(c)) continue
    cia.ojeos = cia.ojeos.filter((x) => x !== o)
    const fuente = o.fuente as Fuente
    const vistos = new Set(cia.informes.map((x) => x.f))
    const lista = activos(c).filter(({ f, k }) => mercadoDe(f.country) === o.pais && f.fama < (fuente === 'contacto' ? 84 : 66) && edad(k, c.anio) < 28 && !vistos.has(f.id) && !cia.contratos.some((x) => x.f === f.id))
    const hallados: string[] = []
    const n = 1 + Math.floor(capacidad(c, 'talento') / 35) + (prob(c.m, 0.4) ? 1 : 0)
    for (let i = 0; i < n && lista.length; i++) {
      const x = conPeso(c.m, lista, ({ f, k }) => Math.max(1, (k.pot - 62) * (0.4 + capacidad(c, 'talento') / 90) + (f.nivel - 50) * 0.6 + 8))
      lista.splice(lista.indexOf(x), 1)
      hallados.push(x.f.id)
    }
    if (prob(c.m, DATOS_FUENTE[fuente].novato)) hallados.push(descubrir(c, o.pais, fuente))
    for (const id of hallados) informar(c, id, fuente)
    noticia(c, 'empresa', 1, hallados.length ? `Vuelve el ojeo de ${o.pais}: ${hallados.length} informe${hallados.length === 1 ? '' : 's'} nuevo${hallados.length === 1 ? '' : 's'} en Talento.` : `El ojeo de ${o.pais} vuelve con las manos vacías.`)
  }
}
/** Alguien que todavía no conocía nadie. Lo has visto tú primero. */
export function descubrir(c: Ctx, pais: string, fuente: Fuente): string {
  const usados = new Set([...c.gente, ...c.retirados].map((f) => f.name.toLowerCase()))
  const estilos = [...new Set(mezclar(c.m, c.gente).slice(0, 60).map((f) => f.style ?? 'Showman'))]
  const x = crearNuevo(c, { pais, estilo: elegir(c.m, estilos), fuente, nombre: nombreNuevo(c.m, usados) })
  x.k.pot = lim(x.k.pot + entre(c.m, 0, 7), 0, 97)
  c.m.carreras[x.f.id] = x.k
  c.gente.push(x.f)
  c.m.cia.perfil.cantera = lim(c.m.cia.perfil.cantera + 1.5)
  return x.f.id
}
