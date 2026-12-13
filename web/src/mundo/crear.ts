import { conPeso, entero, entre, hash, lim, r1 } from './azar'
import { carreraExistente } from './carreras'
import { tierDe } from './cuentas'
import { mercadoDe } from './datos/ciudades'
import { COMPS, FMS_PREST, MARCAS, MERCADOS, ORGS, type SemillaComp } from './datos/semillas'
import { streamersIniciales } from './medios'
import { YO } from './nucleo'
import { audienciaDe } from './organizaciones'
import { DEPTOS, ELITE, P } from './parametros'
import type { Compania, Competencia, Depto, Estrategia, Juez, Marca, Mercado, Mundo, Organizacion, Persona, Segmento } from './tipos'

export interface SemillaJuez { name: string; country?: string; cost: number; likes: string[]; favCountry?: string; random?: boolean }
export interface SemillaMarcaVisual { name: string; cat?: string; bg: string; fg: string }
export interface DatosMundo { anio: number; semilla: number; gente: Persona[]; jueces: SemillaJuez[]; marcas: SemillaMarcaVisual[] }

const OBJETIVOS: Record<Estrategia, string> = { expansion: 'Llegar a países nuevos', prestigio: 'Ser la referencia', rentabilidad: 'Ganar dinero sin sobresaltos', cantera: 'Sacar talento nuevo', raices: 'Mantener la esencia', espectaculo: 'Montar el mejor show' }

export function competenciaDe(s: SemillaComp): Competencia {
  return {
    id: s.id, nombre: s.nombre, siglas: s.siglas, color: s.color, org: s.org, pais: s.pais, paises: s.paises, ciudad: s.ciudad, ident: s.ident, formato: s.formato, plazas: s.plazas, enlace: s.enlace, fundada: s.fundada,
    prest: s.prest, pop: s.pop, cred: s.cred, prod: s.prod, nivel: 0, tier: tierDe(s.prest), bolsa: s.bolsa, mes: s.mes, fechas: s.fechas ?? 1, activa: true, edadMax: s.edadMax, audiencia: audienciaDe(s.ident), causas: ['Punto de partida'], hist: [],
  }
}
const FORMA_FMS: Record<string, Pick<SemillaComp, 'formato' | 'plazas' | 'fechas'>> = { fms_ws: { formato: 'liga', plazas: 10, fechas: 5 }, fms_internacional: { formato: 'eliminacion', plazas: 16, fechas: 1 } }
/** Tus FMS también están en el mundo: se crea su ficha la primera temporada que las activas. */
export function competenciaFms(clave: string, d: { name: string; short: string; color?: string; country?: string }, anio: number): Competencia {
  const [prest, pop] = FMS_PREST[clave] ?? [55, 55]
  const pais = d.country ? mercadoDe(d.country) : null, elite = ELITE.some((e) => e.clave === clave)
  return {
    ...competenciaDe({ id: `f_${clave}`, nombre: d.name, siglas: d.short, color: d.color ?? '#E2101F', org: YO, pais, ciudad: '', ident: pais ? 'profesional' : 'prestigiosa', ...FORMA_FMS[clave] ?? { formato: 'liga', plazas: 10, fechas: 9 }, prest, pop, cred: elite ? 88 : 74, prod: elite ? P.fms.prodElite : P.fms.prodBase, bolsa: 0, mes: 1, fundada: anio - 5, enlace: clave }), propia: true,
  }
}
const organizacion = (s: (typeof ORGS)[number]): Organizacion => ({
  ...s, staff: { ges: Math.round(42 + hash(`${s.id}g`) * 40), mkt: Math.round(35 + s.pop * 0.5), dep: Math.round(40 + s.prest * 0.45) }, rel: {}, talento: [], objetivo: OBJETIVOS[s.estr], activa: true, rojos: 0, hitos: [{ a: s.fundada, txt: 'Fundación' }], balances: [], mercados: [...new Set([s.pais, ...COMPS.filter((k) => k.org === s.id && k.pais).map((k) => k.pais!)])],
})
const POBLACION: Record<string, number> = { España: 48, Argentina: 46, México: 129, Chile: 20, Perú: 34, Colombia: 52, Venezuela: 28, Ecuador: 18, Uruguay: 3.4, Paraguay: 7, Bolivia: 12, 'Puerto Rico': 3.2, 'República Dominicana': 11, Panamá: 4.4, 'Costa Rica': 5.2, Guatemala: 18, Cuba: 11, EEUU: 64 }
const ESTILOS: Record<Segmento, readonly string[]> = { jovenes: ['Showman', 'Punchline', 'Flow'], clasicos: ['Ingenio', 'Métrico', 'Coherencia', 'Poético'], casuales: ['Showman', 'Teatral', 'Punchline'] }
function mercadoInicial(pais: string): Mercado {
  const [interes, compra] = MERCADOS[pais]!
  const seg = (s: Segmento, peso: number): Mercado['seg'][Segmento] => ({ peso, estilo: ESTILOS[s][Math.floor(hash(pais + s) * ESTILOS[s].length)]!, eng: Math.round(interes * (0.75 + hash(`${s}${pais}`) * 0.3)) })
  return { pais, pob: POBLACION[pais] ?? 10, interes, compra, saturacion: 10, seg: { jovenes: seg('jovenes', 0.46), clasicos: seg('clasicos', 0.3), casuales: seg('casuales', 0.24) }, ev: 0 }
}
const juez = (j: SemillaJuez, i: number): Juez => ({
  id: `j${i}`, nombre: j.name, pais: j.country ?? '', exp: Math.round(30 + hash(`${j.name}e`) * 50), rep: Math.round(lim(52 + Math.log10(1 + j.cost) * 6 + hash(`${j.name}r`) * 14)), cons: j.random ? 12 : Math.round(50 + hash(`${j.name}c`) * 42), gustos: j.likes, sesgo: j.favCountry, costo: Math.round(150 + j.cost * 0.35), pol: 0,
})
function marca(v: SemillaMarcaVisual): Marca | null {
  const s = MARCAS[v.name]
  return s ? { id: `m_${v.name.toLowerCase().replace(/\W+/g, '')}`, nombre: v.name, sector: v.cat ?? '', bg: v.bg, fg: v.fg, ...s } : null
}
export function companiaNueva(): Compania {
  const deptos = Object.fromEntries((Object.keys(DEPTOS) as Depto[]).map((d) => [d, { modo: 'recomienda', prioridad: 2 }])) as Compania['deptos']
  return { prest: 18, perfil: { fiab: 55, agr: 20, cantera: 15, prod: 25 }, deptos, personal: [], candidatos: [], contratos: [], programas: [], ojeos: [], informes: [], campanas: [], rel: {}, bandeja: [], recs: [], descartadas: [], objetivos: [], prestamos: [], libro: [], cuentas: {}, sedes: [], hitos: [], marca: {}, vetos: {} }
}

export function crearMundo(d: DatosMundo): Mundo {
  const m: Mundo = {
    v: P.version, azar: d.semilla | 0, n: 0, abs: d.anio * 366, inicio: d.anio, carreras: {}, orgs: ORGS.map(organizacion), comps: COMPS.map(competenciaDe), mercados: Object.keys(MERCADOS).map(mercadoInicial),
    marcas: d.marcas.map(marca).filter((x): x is Marca => !!x), patrocinios: [], streamers: streamersIniciales(), reacciones: [], jueces: d.jueces.map(juez), duelos: {}, noticias: [], archivo: [], records: [], salon: [], rankings: [], cia: companiaNueva(), vistos: {}, cuotas: {}, planeado: 0, pulso: [],
  }
  for (const f of d.gente) { m.carreras[f.id] = carreraExistente(f, d.anio); m.cuotas[f.country] = (m.cuotas[f.country] ?? 0) + 1 }
  repartirAgencias(m, d)
  relacionesIniciales(m)
  return m
}
/** Parte de la escena ya tiene quien le represente cuando empiezas. */
function repartirAgencias(m: Mundo, d: DatosMundo): void {
  const agencias = m.orgs.filter((o) => o.tipo === 'agencia')
  const libres = d.gente.filter((f) => f.fama > 58 && !f.legend).sort((a, b) => hash(a.name) - hash(b.name))
  for (const a of agencias) for (let i = 0; i < 6 && libres.length; i++) {
    const f = conPeso(m, libres, (x) => (mercadoDe(x.country) === a.pais ? 4 : 1))
    libres.splice(libres.indexOf(f), 1)
    a.talento.push(f.id)
    m.carreras[f.id]!.rep_org = { org: a.id, hasta: d.anio + entero(m, 1, 2), excl: false }
  }
}
function relacionesIniciales(m: Mundo): void {
  for (const a of m.orgs) for (const b of m.orgs) {
    if (a.id >= b.id) continue
    const misma = a.pais === b.pais ? -8 : 4
    const afines = a.estr === b.estr ? 12 : 0
    const v = Math.round(misma + afines + entre(m, -18, 22))
    a.rel[b.id] = v
    b.rel[a.id] = v
  }
  for (const o of m.orgs) m.cia.rel[o.id] = { v: 0, conf: 20, contacto: false, tratos: [], hist: [] }
  for (const k of m.comps) k.prest = r1(k.prest)
}
