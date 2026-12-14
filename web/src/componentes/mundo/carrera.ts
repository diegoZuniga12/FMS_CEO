import { etapa } from '../../mundo/carreras'
import { ETAPAS, METAS, PERSONALIDADES } from '../../mundo/datos/textos'
import { opinionDe } from '../../mundo/medios'
import { edad, fechaAbs, hoy, nombreDe, nombreOrg } from '../../mundo/nucleo'
import { cambiosDe } from '../../mundo/progreso'
import { estadoPermiso } from '../../mundo/permisos'
import { legado, rankingActual } from '../../mundo/rankings'
import { NOMBRE_RELACION } from '../../mundo/registro'
import { describirOficio } from '../../mundo/relevo'
import type { Atributo, Carrera, Ctx, Persona } from '../../mundo/tipos'

type Cifra = [nombre: string, valor: string | number]
interface Cruce { id: string; txt: string; que: string; cuenta: string }
export interface DatosCarrera {
  quien: string; situacion: string; mio: boolean; libre: boolean; salon?: number
  cifras: Cifra[]; /** Compite en algo tuyo: hace falta tu permiso para que vaya a otras competencias. */
  tuyo: boolean; sale: boolean
  /** Cuánto ha cambiado el nivel desde que se cerró ese año. */
  cambio: { desde: number; nivel: number } | null
  atributos: [atributo: Atributo, valor: number, cambio: number][]; animo: [string, number][]
  niveles: number[]; famas: number[]; momentos: Carrera['hitos']; cruces: Cruce[]
}
const MOMENTOS = 6, CRUCES = 3
const minuscula = (t: string): string => t.charAt(0).toLowerCase() + t.slice(1)
const oyentes = (miles: number): string => (miles >= 1000 ? `${(miles / 1000).toFixed(1).replace('.', ',')} M` : `${Math.round(miles)} K`)

/** Quién le lleva, si tiene exclusividad y si está de baja. */
function situacion(c: Ctx, f: Persona, k: Carrera): Pick<DatosCarrera, 'situacion' | 'mio' | 'libre'> {
  if (k.retiro) return { situacion: `Se retiró en ${k.retiro.a}: ${k.retiro.motivo}. ${describirOficio(k)}.`, mio: false, libre: false }
  const mio = c.m.cia.contratos.some((x) => x.f === f.id)
  const de = mio ? `Le representa ${c.empresa.name}` : k.rep_org ? `Le representa ${nombreOrg(c, k.rep_org.org)} hasta ${k.rep_org.hasta}` : 'Sin representante'
  const exclusiva = f.exclusivo ? ` Exclusividad con ${nombreOrg(c, f.exclusivo.org)} hasta ${f.exclusivo.hasta}: no puede fichar por tus ligas.` : ''
  const baja = k.baja && k.baja.hasta > hoy(c) ? ` De baja hasta el ${fechaAbs(k.baja.hasta)}: ${k.baja.que}.` : ''
  return { situacion: `${de}.${exclusiva}${baja}`, mio, libre: !mio }
}
function cruces(c: Ctx, id: string): Cruce[] {
  return Object.values(c.m.duelos).filter((d) => (d.a === id || d.b === id) && (d.tipo || d.riv > 20)).sort((a, b) => b.riv - a.riv).slice(0, CRUCES).map((d) => {
    const yo = d.a === id, rival = yo ? d.b : d.a
    return { id: rival, txt: nombreDe(c, rival), que: d.tipo ? NOMBRE_RELACION[d.tipo] : 'Pique', cuenta: yo ? `${d.va}-${d.vb}` : `${d.vb}-${d.va}` }
  })
}
/** La carrera de alguien: cómo es, cómo está, qué ha hecho y con quién se lleva bien o mal. */
export function carreraDe(c: Ctx, id: string): DatosCarrera | null {
  const f = c.persona(id), k = c.m.carreras[id]
  if (!f || !k) return null
  const cambio = k.retiro ? null : cambiosDe(f, k), permiso = estadoPermiso(c, id)
  const puesto = k.retiro ? 0 : rankingActual(c).findIndex((p) => p.id === id) + 1
  return {
    ...situacion(c, f, k), tuyo: permiso.mio && !k.retiro, sale: permiso.libre, cambio: cambio && { desde: cambio.desde, nivel: cambio.nivel }, salon: k.salon, cruces: cruces(c, id),
    quien: `${edad(k, c.anio)} años. ${ETAPAS[etapa(f, k, c.anio)]}. Carácter: ${minuscula(PERSONALIDADES[k.per])}. Su meta: ${minuscula(METAS[k.meta])}.`,
    cifras: [['Ranking actual', puesto || '—'], ['Legado', legado(f, k).pts.toLocaleString('es-ES')], ['Este año', `${k.t.v}/${k.t.b}`], ['Opinión en redes', opinionDe(c, id)], ...(k.musica.oy > 5 ? [['Oyentes', oyentes(k.musica.oy)] as Cifra] : [])],
    atributos: (Object.entries(k.at) as [Atributo, number][]).sort((a, b) => b[1] - a[1]).map(([a, n]) => [a, n, cambio?.at[a] ?? 0]),
    animo: [['Forma', k.forma], ['Confianza', k.conf], ['Motivación', k.mot], ['Cansancio', k.fat], ['Reputación', k.rep]],
    niveles: [...(k.ini ? [k.ini[0]] : []), ...k.anios.map((y) => y[1]), f.nivel], famas: [...(k.ini ? [k.ini[1]] : []), ...k.anios.map((y) => y[2]), f.fama], momentos: [...k.hitos].reverse().slice(0, MOMENTOS),
  }
}
