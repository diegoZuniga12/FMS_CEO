import { campana, lim, media } from './azar'
import { ciudad, mercadoDe, type Ciudad } from './datos/ciudades'
import { P } from './parametros'
import { duelo } from './nucleo'
import type { Competencia, Ctx, Mercado, Segmento, Tier } from './tipos'

export const mercado = (c: Ctx, pais: string): Mercado => {
  const clave = mercadoDe(pais)
  return c.m.mercados.find((x) => x.pais === clave) ?? c.m.mercados[0]!
}
export const SEGMENTOS: Record<Segmento, { nombre: string; txt: string }> = {
  jovenes: { nombre: 'Jóvenes', txt: 'Viven en redes, siguen a streamers y se mueven por hype.' },
  clasicos: { nombre: 'Fieles', txt: 'Buscan nivel y credibilidad. Pagan por un buen cartel.' },
  casuales: { nombre: 'Casuales', txt: 'Solo vienen si hay nombres famosos y buena producción.' },
}

export interface Cartel {
  comp: Pick<Competencia, 'pop' | 'cred' | 'prod' | 'audiencia' | 'tier' | 'ident'>
  ciudad: string
  /** Las FMS giran por más ciudades de las que hay en la lista: si llega, manda sobre el nombre. */
  lugar?: Ciudad
  mes: number
  parts: readonly string[]
  cruces?: readonly [string, string][]
  entrada: number
  /** Dinero puesto en anunciarlo. */
  marketing: number
  produccion: number
}
export interface Demanda { personas: number; factores: { txt: string; v: number }[] }

/** Tirón de un cartel, de 0 a 1: mandan los más conocidos, y una rivalidad de verdad suma. */
export function tironCartel(c: Ctx, parts: readonly string[], cruces: readonly [string, string][] = []): number {
  const famas = parts.map((id) => { const f = c.persona(id); return f ? f.fama * 0.75 + (f.hype ?? 40) * 0.25 : 30 }).sort((a, b) => b - a)
  const arriba = media(famas.slice(0, Math.max(3, Math.ceil(famas.length / 2))))
  const picante = Math.max(0, ...cruces.map(([a, b]) => (duelo(c.m, a, b)?.riv ?? 0))) / 100
  return lim((famas.length ? arriba / 100 : 0.25) + picante * 0.07, 0, 1.05)
}
export const eficaciaMarketing = (gasto: number, pop: number): number => gasto / (gasto + 3500 + pop * 160)
export const entradaJusta = (c: Ctx, tier: Tier, pais: string): number => Math.max(3, Math.round(P.publico.entrada[tier] * (0.55 + mercado(c, pais).compra / 130)))

/** Cuánta gente querría ir. La misma cuenta sirve para el resultado real y para las previsiones. */
export function demanda(c: Ctx, x: Cartel): Demanda {
  const lugar: Ciudad = x.lugar ?? ciudad(x.ciudad)
  const M = mercado(c, lugar.pais)
  const cartel = tironCartel(c, x.parts, x.cruces)
  const mkt = eficaciaMarketing(x.marketing, x.comp.pop)
  const gusto = (Object.keys(M.seg) as Segmento[]).reduce((a, s) => a + M.seg[s].peso * (x.comp.audiencia[s] / 100) * (M.seg[s].eng / 60), 0)
  const partes = [
    { txt: 'Popularidad del evento', v: (x.comp.pop / 100) * 0.4 }, { txt: 'Cartel', v: cartel * 0.26 }, { txt: `Interés en ${lugar.pais}`, v: (M.interes / 100) * 0.15 },
    { txt: `Escena de ${lugar.nombre}`, v: (lugar.escena / 100) * 0.06 }, { txt: 'Promoción', v: mkt * 0.12 }, { txt: 'Encaje con el público', v: (gusto - 0.5) * 0.05 },
  ]
  const tiron = partes.reduce((a, p) => a + p.v, 0)
  const justa = entradaJusta(c, x.comp.tier, lugar.pais)
  const precio = lim((justa / Math.max(1, x.entrada)) ** 0.85, 0.2, 1.7)
  const pob = 0.72 + Math.min(0.5, Math.log10(1 + lugar.pob) * 0.42)
  const ocio = lugar.festival === x.mes ? 0.82 : 1
  const cansado = 1 - M.saturacion / 320
  const personas = P.publico.base * Math.exp(P.publico.techo * tiron) * precio * pob * ocio * cansado * (0.93 + x.produccion / 900)
  return { personas, factores: [...partes, { txt: x.entrada > justa * 1.15 ? 'Entrada cara' : 'Precio de la entrada', v: (precio - 1) * 0.12 }, ...(ocio < 1 ? [{ txt: `${lugar.nombre} tiene otros festivales ese mes`, v: -0.05 }] : []), ...(cansado < 0.92 ? [{ txt: 'Público saturado de eventos', v: cansado - 1 }] : [])] }
}

/** Un evento deja huella en el público del país: los buenos enganchan, y demasiados seguidos cansan. */
export function notarEvento(c: Ctx, pais: string, asist: number, nota: number): void {
  const M = mercado(c, pais)
  const eco = Math.min(1.6, asist / 4000)
  M.ev++
  M.interes = lim(M.interes + (nota - 5.9) * 0.16 * (0.3 + eco) * (1 - M.interes / 125), 8, 98)
  M.saturacion = lim(M.saturacion + 2 + eco * 3)
}
/** Cada mes el interés tira hacia su sitio y la saturación baja. */
export function mesMercados(c: Ctx, base: Record<string, [number, number]>): void {
  for (const M of c.m.mercados) {
    const [hogar, compra] = base[M.pais] ?? [45, 45]
    M.interes = lim(M.interes + (hogar - M.interes) * 0.018 + campana(c.m) * 0.35, 8, 98)
    M.compra = lim(M.compra + (compra - M.compra) * 0.02 + campana(c.m) * 0.5, 8, 98)
    M.saturacion = lim(M.saturacion * 0.72)
    for (const s of Object.values(M.seg)) s.eng = lim(s.eng + (M.interes * 0.85 - s.eng) * 0.06 + campana(c.m), 10, 95)
  }
}
