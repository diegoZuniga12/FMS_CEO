import { mejorarRelacion } from './alianzas'
import { lim } from './azar'
import { proponer } from './contratos'
import { ciudad } from './datos/ciudades'
import { conPermiso, esMio, pretendidos } from './invitaciones'
import { cobrar } from './finanzas'
import { bien, comp, dinero, fallo, fecha, nombreDe, org, pesoTier } from './nucleo'
import type { Competencia, Ctx, Edicion, Propuesta, Resultado } from './tipos'

/**
 * Las competencias grandes de otras casas necesitan a tu gente para crecer, así que te la piden antes de cerrar su
 * cartel y te pagan por cederla; si no contestas, se entiende que no. A lo pequeño tus representados van solos, y quien
 * está fichado en tus ligas solo si le das un permiso fijo.
 */
/** Cada persona que cedes hace algo más popular a la competencia rival. */
const CIERRE = 20, MINIMO = 5, CRECE = 0.4

/** Petición de una competencia. `no` son los que no dejas ir aunque digas que sí al resto. */
export interface DatosPermiso { k: string; o: string; ids: string[]; no: string[] }
export const datosPermiso = (p: Propuesta): DatosPermiso => p.d as unknown as DatosPermiso

const lista = (nombres: string[]): string => (nombres.length < 2 ? nombres.join('') : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`)
const peticion = (c: Ctx, k: Competencia): Propuesta | undefined => c.m.cia.bandeja.find((p) => p.tipo === 'permiso' && datosPermiso(p).k === k.id)
/** Mientras no contestes, el cartel espera (hasta que caduca la petición). */
export const esperaPermiso = (c: Ctx, k: Competencia): boolean => !!peticion(c, k)

/** Lo que te pagan por ceder a alguien: más cuanto más nombre tiene y más grande es la competencia. */
export const cesion = (c: Ctx, k: Competencia, id: string): number => Math.round(((c.persona(id)?.fama ?? 0) ** 2 * pesoTier(k.tier) * 0.06) / 50) * 50
export const cesionDe = (c: Ctx, d: DatosPermiso): number => { const k = comp(c.m, d.k); return k ? d.ids.filter((id) => !d.no.includes(id)).reduce((a, id) => a + cesion(c, k, id), 0) : 0 }

export function pedirPermisos(c: Ctx, k: Competencia, ed: Edicion): void {
  ed.pedido = true
  const dia = ed.dias[0]!, plazo = Math.max(MINIMO, dia - CIERRE - c.dia)
  const ids = pretendidos(c, k)
  if (!ids.length || peticion(c, k) || plazo >= dia - c.dia) return
  const d: DatosPermiso = { k: k.id, o: k.org, ids, no: [] }
  proponer(c, { tipo: 'permiso', titulo: `${k.nombre} te pide gente`, txt: `${ciudad(ed.ciudad).nombre}, ${fecha(dia)}. Con tu gente crecen; la tuya coge experiencia, pero vuelve cansada.`, d: { ...d } }, plazo)
}
/** Quita o vuelve a poner a alguien en la lista de los que dejas ir. */
export function alternarEnPeticion(c: Ctx, id: string, quien: string): Resultado {
  const p = c.m.cia.bandeja.find((x) => x.id === id)
  if (!p || p.tipo !== 'permiso') return fallo('Esa petición ya ha caducado.')
  const { no } = datosPermiso(p), fuera = no.includes(quien)
  p.d = { ...p.d, no: fuera ? no.filter((x) => x !== quien) : [...no, quien] }
  return bien(fuera ? `${nombreDe(c, quien)} irá si dices que sí.` : `${nombreDe(c, quien)} se queda.`)
}
export function responderPermiso(c: Ctx, p: Propuesta, si: boolean): Resultado {
  const d = datosPermiso(p), k = comp(c.m, d.k), ed = k?.ed
  if (!k || !ed || ed.fin || ed.convocada) return fallo('Esa competencia ya ha cerrado su cartel.')
  // alguien puede haber dejado de ser tuyo mientras decidías
  const van = si ? d.ids.filter((id) => !d.no.includes(id) && esMio(c, id)) : []
  ed.permiso = van
  for (const id of d.ids) animar(c, id, van.includes(id))
  const pago = van.reduce((a, id) => a + cesion(c, k, id), 0), o = org(c.m, d.o)
  cobrar(c, 'comisiones', pago)
  if (o) o.caja -= pago
  k.pop = lim(k.pop + van.length * CRECE)
  mejorarRelacion(c, d.o, van.length ? 4 : -1, van.length ? `Dejas ir a tu gente a ${k.nombre}` : `No dejas ir a nadie a ${k.nombre}`)
  return bien(van.length ? `${lista(van.map((id) => nombreDe(c, id)))} ${van.length > 1 ? 'irán' : 'irá'} a ${k.nombre}. Cobras ${dinero(pago)}.` : `Nadie de los tuyos irá a ${k.nombre}.`)
}
/** A nadie le gusta perderse un cartel, salvo que necesite descansar. */
function animar(c: Ctx, id: string, va: boolean): void {
  const q = c.m.carreras[id], x = c.m.cia.contratos.find((y) => y.f === id)
  if (!q) return
  const gusto = va ? 2 : q.fat > 55 ? 1 : -2
  q.mot = lim(q.mot + gusto)
  if (x) x.sat = lim(x.sat + gusto)
}

const alternar = (lista: readonly string[] = [], id: string): string[] => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id])
/** Cambia si alguien compite por su cuenta en unders y cosas pequeñas. */
export function cambiarPermiso(c: Ctx, id: string): Resultado {
  const { cia } = c.m
  if (!esMio(c, id)) return fallo('Solo decides por la gente que representas o tienes en tus ligas.')
  if (c.enMisLigas(id)) cia.permisos = alternar(cia.permisos, id)
  else cia.quietos = alternar(cia.quietos, id)
  return bien(conPermiso(c, id) ? `${nombreDe(c, id)} compite por su cuenta cuando puede.` : `${nombreDe(c, id)} no compite fuera de momento.`)
}
/** Si es de los tuyos y si puede competir fuera sin preguntar. */
export const estadoPermiso = (c: Ctx, id: string): { mio: boolean; libre: boolean } => ({ mio: esMio(c, id), libre: conPermiso(c, id) })
