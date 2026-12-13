import { lim } from './azar'
import { FMS_PREST } from './datos/semillas'
import { apoyo } from './ligas'
import { marcaEn, paisesConMarca } from './marketing'
import { conTrato, esElite, YO } from './nucleo'
import { P } from './parametros'
import { capacidad } from './personal'
import { eficaciaMarketing } from './publico'
import type { Competencia, Ctx, Depto, Organizacion } from './tipos'

/**
 * La FMS es una sola marca: lo que hace la compañía (marketing, producción, equipo, alianzas) mueve el dinero
 * y el hype de cada liga. Aquí se calcula cuánto y por qué; el motor de siempre lo aplica en cada jornada.
 */
export interface Parte { txt: string; v: number }
/** `v` es lo que suma o resta: 0,08 es un 8 % más. En el hype son puntos. */
export interface Empuje { v: number; partes: Parte[] }
export interface Empujes { taquilla: Empuje; visitas: Empuje; patrocinio: Empuje; produccion: Empuje; hype: Empuje }

const SOLO = 14
/** De 0 a 1: lo que aporta un departamento por encima de no tener a nadie. */
const equipo = (c: Ctx, d: Depto): number => Math.max(0, capacidad(c, d) - SOLO) / (100 - SOLO)
/** Lo que no llega a mover ni un 1 % (o medio punto de hype) no se cuenta como motivo. */
const sumar = (partes: Parte[], min: number, max: number, seNota = 0.005): Empuje => ({ v: lim(partes.reduce((a, p) => a + p.v, 0), min, max), partes: partes.filter((p) => Math.abs(p.v) >= seNota).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) })

/** Lo conocida que es la FMS donde compite esa liga. La cima mira a los países donde más suena. */
export function marcaDeLiga(c: Ctx, k: Competencia): number {
  if (k.pais) return marcaEn(c, k.pais)
  const l = paisesConMarca(c).slice(0, 4).map((p) => marcaEn(c, p))
  return l.reduce((a, n) => a + n, 0) / 4
}
/** Las competencias de otros que buscan al mismo público que esa liga, de más a menos tirón. */
export const rivalesDe = (c: Ctx, k: Competencia): Competencia[] => c.m.comps.filter((x) => x.activa && !x.propia && x.pais === k.pais).sort((a, b) => b.pop - a.pop)

function sombra(c: Ctx, k: Competencia): Parte {
  const r = rivalesDe(c, k)[0]
  if (!r) return { txt: 'Sin rivales en el país', v: 0.04 }
  return { txt: r.pop > k.pop ? `${r.nombre} atrae más público` : `Atraes más público que ${r.nombre}`, v: lim((k.pop - r.pop) * 0.003, -0.07, 0.07) }
}
export function empujes(c: Ctx, k: Competencia): Empujes {
  const [prest0, pop0] = FMS_PREST[k.enlace ?? ''] ?? [55, 55]
  const prod = k.prod - (esElite(k) ? P.fms.prodElite : P.fms.prodBase), pop = k.pop - pop0, marca = marcaDeLiga(c, k)
  const promo = eficaciaMarketing(apoyo(c, k), k.pop), { fiab } = c.m.cia.perfil
  const emision = c.m.orgs.some((o) => conTrato(c.m, o.id, 'medios')), donde = k.pais ? `La FMS es conocida en ${k.pais}` : 'La FMS es conocida en el mundo'
  return {
    taquilla: sumar([{ txt: 'Puesta en escena', v: prod * 0.004 }, { txt: 'Popularidad de la liga', v: pop * 0.005 }, { txt: 'Campañas en marcha', v: promo * 0.16 }, sombra(c, k)], -0.25, 0.4),
    visitas: sumar([{ txt: 'Popularidad de la liga', v: pop * 0.004 }, { txt: donde, v: marca * 0.0012 }, { txt: 'Equipo de marketing', v: equipo(c, 'marketing') * 0.07 }, { txt: 'Emisión conjunta', v: emision ? 0.04 : 0 }], -0.2, 0.35),
    patrocinio: sumar([{ txt: 'Prestigio de la liga', v: (k.prest - prest0) * 0.01 }, { txt: donde, v: marca * 0.002 }, { txt: 'Equipo de negocio', v: equipo(c, 'negocio') * 0.22 }, { txt: fiab >= 55 ? 'Cumples lo que firmas' : 'Fama de no cumplir', v: (fiab - 55) * 0.003 }], -0.3, 0.6),
    produccion: sumar([{ txt: 'Equipo de producción', v: -equipo(c, 'produccion') * 0.18 }, { txt: 'Control de finanzas', v: -equipo(c, 'finanzas') * 0.07 }, { txt: prod > 0 ? 'Montaje más grande' : 'Montaje más pequeño', v: prod * 0.006 }], -0.25, 0.25),
    hype: sumar([{ txt: donde, v: marca * 0.05 }, { txt: 'Campañas en marcha', v: promo * 7 }, { txt: 'Popularidad de la liga', v: pop * 0.12 }], -6, 10, 0.5),
  }
}

/* ---------- la FMS frente a las demás marcas ---------- */
export interface MarcaRival { id: string; nombre: string; siglas: string; color: string; prest: number; yo: boolean; puesto: number; o?: Organizacion }
/** Quién manda en el freestyle: la FMS y las organizaciones que montan eventos, por prestigio. */
export function tablaMarcas(c: Ctx): MarcaRival[] {
  const rivales = c.m.orgs.filter((o) => o.activa && o.tipo !== 'agencia').map((o) => ({ id: o.id, nombre: o.nombre, siglas: o.siglas, color: o.color, prest: o.prest, yo: false, o }))
  return [...rivales, { id: YO, nombre: c.empresa.name, siglas: 'FMS', color: '#E2101F', prest: c.m.cia.prest, yo: true }].sort((a, b) => b.prest - a.prest).map((x, i) => ({ ...x, puesto: i + 1 }))
}
export const puestoFms = (c: Ctx): number => tablaMarcas(c).find((x) => x.yo)!.puesto

/* ---------- cuentas de una liga ---------- */
export interface CuentasLiga { taquilla: number; visitas: number; patrocinio: number; merch: number; fichajes: number; produccion: number; saldo: number }
export function cuentasDe(c: Ctx, k: Competencia): CuentasLiga {
  const clave = k.enlace!, hay = c.m.cia.cuentas[clave], x = hay?.a === c.anio ? hay : { taquilla: 0, patrocinio: 0, produccion: 0, merch: 0 }
  const { entradas, fichajes } = c.fms.dinero(clave), visitas = entradas - x.taquilla
  return { taquilla: x.taquilla, visitas, patrocinio: x.patrocinio, merch: x.merch, fichajes, produccion: x.produccion, saldo: entradas + x.patrocinio + x.merch - fichajes - x.produccion }
}
/** Público por noche: el de esta temporada si ya se ha jugado algo, o el de la última. */
export const publicoNoche = (k: Competencia): number => Math.round(k.ed?.i ? k.ed.asist / k.ed.i : (k.hist.at(-1)?.asist ?? 0) / Math.max(1, k.fechas))
