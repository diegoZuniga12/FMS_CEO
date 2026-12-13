import { elegir, mezclar } from './azar'
import { relacionCia } from './alianzas'
import { ciudad } from './datos/ciudades'
import { cobrar, deuda } from './finanzas'
import { marcaEn } from './marketing'
import { bien, comp, dinero, fallo, hoy, noticia, org } from './nucleo'
import { P } from './parametros'
import { misFms, nacionales, puertasElite } from './ligas'
import { pesoTier } from './nucleo'
import type { Ctx, Objetivo, Resultado } from './tipos'

/** Metas que salen de tu situación real, no de una lista fija. Son opcionales: no caducan, se pueden cambiar y solo suman. */
type Semilla = Omit<Objetivo, 'id' | 'desde' | 'ini'>

/** Cuánto llevas de cada meta. Se calcula siempre con el estado del mundo, nunca se apunta a mano. */
export function progreso(c: Ctx, o: Objetivo): number {
  const { cia } = c.m
  const ref = o.ref ?? ''
  switch (o.tipo) {
    case 'contrato': return cia.contratos.length
    case 'equipo': return cia.personal.length
    case 'liga': return nacionales(c).length
    case 'estrellas': return c.empresa.stars
    case 'promesa': return c.persona(ref)?.nivel ?? 0
    case 'titulos': return cia.contratos.reduce((a, x) => a + (c.m.carreras[x.f]?.hitos.filter((h) => h.tipo === 'titulo' && h.a * 366 + h.d >= o.desde).length ?? 0), 0)
    case 'publico': return Math.max(0, ...misFms(c).filter((k) => k.ed && k.ed.a * 366 + (k.ed.dias[k.ed.i - 1] ?? 0) >= o.desde).map((k) => Math.round(k.ed!.asist / Math.max(1, k.ed!.i))))
    case 'marca': return marcaEn(c, ref)
    case 'relacion': return Math.round(relacionCia(c, ref).v)
    case 'prestigio': return Math.round(cia.prest)
    case 'categoria': { const k = comp(c.m, ref); return k ? pesoTier(k.tier) : 0 }
    case 'cima': return c.m.comps.some((k) => k.enlace === ref && k.hist.some((h) => h.a * 366 + 365 > o.desde)) ? 1 : 0
    case 'deuda': return o.ini - deuda(c)
    case 'superar': return (org(c.m, ref)?.prest ?? 999) < cia.prest ? 1 : 0
    default: return 0
  }
}
function posibles(c: Ctx): Semilla[] {
  const { cia } = c.m
  const l: Semilla[] = []
  const mias = nacionales(c)
  if (!cia.contratos.length) l.push({ tipo: 'contrato', txt: 'Firma a tu primera promesa', meta: 1, premio: 1.5 })
  if (cia.personal.length < 2) l.push({ tipo: 'equipo', txt: 'Monta un equipo de tres personas', meta: 3, premio: 1.5 })
  if (mias.length && mias.length < c.cupoLigas) l.push({ tipo: 'liga', txt: mias.length === 1 ? 'Abre tu segunda liga nacional' : `Lleva ${mias.length + 1} ligas nacionales a la vez`, meta: mias.length + 1, premio: 2 })
  if (c.empresa.stars < 5) l.push({ tipo: 'estrellas', txt: c.empresa.stars === 4 ? 'Consigue 5 estrellas y abre la World Series' : `Consigue ${c.empresa.stars + 1} ${c.empresa.stars ? 'estrellas' : 'estrella'}`, meta: c.empresa.stars + 1, premio: 2 })
  for (const p of puertasElite(c)) if (p.abierta && !p.k?.hist.length) l.push({ tipo: 'cima', ref: p.clave, txt: `Celebra tu primera ${p.nombre}`, meta: 1, premio: 5 })
  const joven = cia.contratos.map((x) => c.persona(x.f)).find((f) => f && (c.m.carreras[f.id]?.pot ?? 0) > f.nivel + 6)
  if (joven) l.push({ tipo: 'promesa', ref: joven.id, txt: `Lleva a ${joven.name} al nivel ${joven.nivel + 5}`, meta: joven.nivel + 5, premio: 2.5 })
  if (cia.contratos.length >= 2) l.push({ tipo: 'titulos', txt: 'Que tu gente gane tres títulos', meta: 3, premio: 2.5 })
  if (mias.length) {
    const mejor = Math.max(...mias.map((k) => (k.hist.at(-1)?.asist ?? 0) / k.fechas), 1500)
    const meta = Math.max(500, Math.round((mejor * 1.3) / 100) * 100)
    l.push({ tipo: 'publico', txt: `Junta a ${meta.toLocaleString('es-ES')} personas en una jornada`, meta, premio: 2 })
    const k = elegir(c.m, mias)
    if (pesoTier(k.tier) < 4) l.push({ tipo: 'categoria', ref: k.id, txt: `Sube ${k.nombre} a la siguiente categoría`, meta: pesoTier(k.tier) + 1, premio: 3 })
    const pais = k.pais ?? ciudad(k.ciudad).pais
    if (marcaEn(c, pais) < 70) l.push({ tipo: 'marca', ref: pais, txt: `Que te conozcan en ${pais}`, meta: marcaEn(c, pais) + 20, premio: 1.5 })
  }
  const cercanas = c.m.orgs.filter((o) => o.activa && o.prest > cia.prest && o.prest < cia.prest + 14)
  if (cercanas.length) { const o = elegir(c.m, cercanas); l.push({ tipo: 'superar', ref: o.id, txt: `Adelanta en prestigio a ${o.nombre}`, meta: 1, premio: 2 }) }
  const aliables = c.m.orgs.filter((o) => o.activa && relacionCia(c, o.id).v < 25 && relacionCia(c, o.id).v > -30)
  if (aliables.length) { const o = elegir(c.m, aliables); l.push({ tipo: 'relacion', ref: o.id, txt: `Gánate la confianza de ${o.nombre}`, meta: 35, premio: 1.5 }) }
  if (deuda(c) > 60000) l.push({ tipo: 'deuda', txt: 'Devuelve la mitad de lo que debes', meta: Math.round(deuda(c) / 2), premio: 2 })
  return l
}
/** Lo que da una meta: puntos de reputación y algo de dinero, más cuanto mayor es la empresa. */
export function premioDe(c: Ctx, o: Objetivo): { puntos: number; dinero: number } {
  return { puntos: Math.round(o.premio * P.compania.repObjetivo), dinero: Math.round((o.premio * P.compania.dineroObjetivo * (1 + c.empresa.stars * 0.5)) / 500) * 500 }
}
const pendientes = (c: Ctx): Objetivo[] => c.m.cia.objetivos.filter((o) => !o.estado)
function crear(c: Ctx, s: Semilla): Objetivo {
  const o: Objetivo = { ...s, id: c.nuevoId('t'), desde: hoy(c), ini: s.tipo === 'deuda' ? deuda(c) : 0 }
  return s.tipo === 'deuda' ? o : { ...o, ini: progreso(c, o) }
}
/** Paga las metas cumplidas y retira las que ya no tienen sentido. */
export function revisarObjetivos(c: Ctx): void {
  const { cia } = c.m
  for (const o of pendientes(c)) {
    if (progreso(c, o) < o.meta) continue
    const p = premioDe(c, o)
    o.estado = 'cumplido'
    c.empresa.reputation += p.puntos
    cobrar(c, 'objetivos', p.dinero)
    cia.hitos.push({ abs: hoy(c), txt: o.txt })
    noticia(c, 'empresa', 2, `Objetivo cumplido: ${o.txt.charAt(0).toLowerCase()}${o.txt.slice(1)}. Ganas ${p.puntos} puntos de reputación y ${dinero(p.dinero)}.`)
  }
  cia.objetivos = [...cia.objetivos.filter((o) => o.estado === 'cumplido').slice(-12), ...pendientes(c).filter((o) => !huerfano(c, o))]
}
export function mesObjetivos(c: Ctx): void {
  revisarObjetivos(c)
  for (const s of mezclar(c.m, posibles(c))) {
    const abiertos = pendientes(c)
    if (abiertos.length >= P.compania.maxObjetivos) break
    if (!abiertos.some((o) => o.tipo === s.tipo)) c.m.cia.objetivos.push(crear(c, s))
  }
}
/** No te interesa: sale otra de un tipo distinto, sin coste. */
export function cambiarObjetivo(c: Ctx, id: string): Resultado {
  const { cia } = c.m
  if (!pendientes(c).some((o) => o.id === id)) return fallo('Ese objetivo ya no está.')
  const otra = mezclar(c.m, posibles(c)).find((s) => !pendientes(c).some((o) => o.tipo === s.tipo))
  if (!otra) return fallo('Ahora mismo no hay otro objetivo que proponerte.')
  const nueva = crear(c, otra)
  cia.objetivos = cia.objetivos.map((o) => (o.id === id ? nueva : o))
  return bien(`Nuevo objetivo: ${nueva.txt.charAt(0).toLowerCase()}${nueva.txt.slice(1)}.`)
}
/** La persona, competencia u organización de la que hablaba ya no está. */
function huerfano(c: Ctx, o: Objetivo): boolean {
  if (o.tipo === 'promesa') return !c.m.cia.contratos.some((x) => x.f === o.ref)
  if (o.tipo === 'categoria') return !comp(c.m, o.ref)?.activa
  return (o.tipo === 'superar' || o.tipo === 'relacion') && !org(c.m, o.ref)?.activa
}
