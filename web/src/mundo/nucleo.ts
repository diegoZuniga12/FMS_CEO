import { lim } from './azar'
import { ELITE, P } from './parametros'
import type { Carrera, Competencia, Ctx, Duelo, Hito, Mundo, Noticia, Organizacion, Persona, Tier, TipoAlianza, TipoNoticia } from './tipos'

/** Id de tu compañía cuando hace de organización. */
export const YO = 'yo'

export const absDia = (anio: number, dia: number): number => anio * 366 + dia
export const anioDe = (abs: number): number => Math.floor(abs / 366)
export const hoy = (c: Ctx): number => absDia(c.anio, c.dia)
const MESES = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
const NOMBRES_MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
export const diaDelMes = (mes: number, dia = 1): number => MESES[lim(mes, 1, 12) - 1]! + dia - 1
export const mesDe = (dia: number): number => { let m = 12; while (m > 1 && MESES[m - 1]! > dia) m--; return m }
export const fecha = (dia: number): string => `${dia - MESES[mesDe(dia) - 1]! + 1} ${NOMBRES_MES[mesDe(dia) - 1]}`
export const fechaAbs = (abs: number): string => `${fecha(abs % 366)} ${anioDe(abs)}`
/** Suma días contando que el año del juego tiene 365 o 366. */
export const masDias = (c: Ctx, n: number): number => { const t = c.dia + n; return t < 365 ? absDia(c.anio, t) : absDia(c.anio + 1, t - 365) }

/* ---------- buscar ---------- */
export const nombreDe = (c: Ctx, id: string | undefined): string => (id && c.persona(id)?.name) || '—'
export const carrera = (m: Mundo, id: string): Carrera | undefined => m.carreras[id]
export const comp = (m: Mundo, id: string | undefined): Competencia | undefined => m.comps.find((x) => x.id === id)
export const org = (m: Mundo, id: string | undefined): Organizacion | undefined => m.orgs.find((x) => x.id === id)
export const nombreOrg = (c: Ctx, id: string): string => (id === YO ? c.empresa.name : (org(c.m, id)?.nombre ?? '—'))
export const edad = (k: Carrera, anio: number): number => anio - k.nace
export const activos = (c: Ctx): { f: Persona; k: Carrera }[] => {
  const salida: { f: Persona; k: Carrera }[] = []
  for (const f of c.gente) { const k = c.m.carreras[f.id]; if (k && !k.retiro) salida.push({ f, k }) }
  return salida
}
/** Las FMS son las competencias de la persona que juega. */
export const esFms = (k: Competencia): boolean => !!k.enlace?.startsWith('fms_')
/** World Series e Internacional: lo más alto del freestyle. */
export const esElite = (k: Competencia): boolean => ELITE.some((e) => e.clave === k.enlace)
export const pesoTier = (t: Tier): number => ({ GOD: 5, S: 4, A: 3, B: 2, C: 1 })[t]

/* ---------- apuntar ---------- */
export function noticia(c: Ctx, tipo: TipoNoticia, imp: 1 | 2 | 3, txt: string, de: { f?: string; c?: string; o?: string } = {}): void {
  const n: Noticia = { abs: hoy(c), tipo, imp, txt, ...de }
  c.m.noticias.unshift(n)
  if (c.m.noticias.length > P.noticias.max) c.m.noticias.length = P.noticias.max
  if (imp < 2) return
  c.m.archivo.push(n)
  if (c.m.archivo.length > P.noticias.archivo) {
    const i = c.m.archivo.findIndex((x) => x.imp < 3)
    c.m.archivo.splice(i < 0 ? 0 : i, 1)
  }
}

const MAX_HITOS = 60
export function hito(c: Ctx, k: Carrera, tipo: Hito['tipo'], txt: string, mas: { c?: string; peso?: number } = {}): void {
  k.hitos.push({ a: c.anio, d: c.dia, tipo, txt, ...mas })
  if (k.hitos.length > MAX_HITOS) {
    const i = k.hitos.findIndex((h) => h.tipo === 'podio' || h.tipo === 'final' || h.tipo === 'sorpresa' || h.tipo === 'contrato')
    if (i >= 0) k.hitos.splice(i, 1)
  }
}

/* ---------- cruces entre dos freestylers ---------- */
export const claveDuelo = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`)
export const duelo = (m: Mundo, a: string, b: string): Duelo | undefined => m.duelos[claveDuelo(a, b)]
export function dueloSeguro(m: Mundo, a: string, b: string): Duelo {
  const clave = claveDuelo(a, b)
  const [x, y] = a < b ? [a, b] : [b, a]
  return (m.duelos[clave] ??= { a: x, b: y, va: 0, vb: 0, ult: 0, riv: 0 })
}
/** Relación entre dos organizaciones, de -100 a 100. */
export const relacion = (m: Mundo, a: string, b: string): number => (a === YO ? (m.cia.rel[b]?.v ?? 0) : b === YO ? (m.cia.rel[a]?.v ?? 0) : (org(m, a)?.rel[b] ?? 0))

/** ¿Hay un trato en vigor de ese tipo con esa organización? */
export const conTrato = (m: Mundo, o: string, tipo: TipoAlianza): boolean => !!m.cia.rel[o]?.tratos.some((t) => t.tipo === tipo)

export const dinero = (n: number): string => `${Math.round(n).toLocaleString('es-ES')} €`
/** Un decimal, como se escribe en español: 7,5. */
export const coma = (n: number): string => n.toFixed(1).replace('.', ',')
export const dineroK = (n: number): string => (Math.abs(n) >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} M€` : Math.abs(n) >= 9950 ? `${Math.round(n / 1000)} K€` : Math.abs(n) >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} K€` : `${Math.round(n)} €`)
export const fallo = (txt: string): { ok: false; txt: string } => ({ ok: false, txt })
export const bien = (txt: string): { ok: true; txt: string } => ({ ok: true, txt })
