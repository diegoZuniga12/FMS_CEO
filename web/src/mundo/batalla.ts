import { campana, lim, media, r1 } from './azar'
import { duelo } from './nucleo'
import { P } from './parametros'
import { mercadoDe } from './datos/ciudades'
import { sincronizar } from './carreras'
import type { Atributo, Carrera, Combate, Ctx, Identidad, Juez, Persona } from './tipos'

/** Qué se valora más en cada tipo de competencia. */
const CLAVES: Record<Identidad, readonly Atributo[]> = {
  profesional: ['consistencia', 'adaptacion'], underground: ['improvisacion', 'creatividad'], prestigiosa: ['mentalidad', 'punchline'], juvenil: ['tecnica', 'flow'], espectaculo: ['escena', 'punchline'],
  tecnica: ['tecnica', 'metrica'], equipos: ['adaptacion', 'escena'], tradicional: ['punchline', 'improvisacion'], experimental: ['creatividad', 'adaptacion'],
}
const FAVORECE: Record<Identidad, string> = {
  profesional: 'su regularidad', underground: 'su improvisación', prestigiosa: 'su cabeza en los días grandes', juvenil: 'su técnica', espectaculo: 'su puesta en escena', tecnica: 'su técnica', equipos: 'su adaptación', tradicional: 'su pegada', experimental: 'su creatividad',
}

export interface Situacion {
  ident: Identidad
  ronda: string
  /** De 0 (plaza) a 1 (final del mundo). */
  presion: number
  /** País donde se juega. */
  pais?: string
  jueces: readonly Juez[]
}
interface Actuacion { valor: number; por: { txt: string; v: number }[] }

/** Lo que rinde alguien hoy, y por qué. */
export function actuacion(c: Ctx, f: Persona, k: Carrera, rival: string, s: Situacion): Actuacion {
  const B = P.batalla
  sincronizar(f, k)
  const especial = (media(CLAVES[s.ident].map((a) => k.at[a])) - f.nivel) * 0.3
  const d = duelo(c.m, f.id, rival)
  const tipo = d && d.riv > 35 ? d.riv / 100 : 0
  const previas = d ? (d.a === f.id ? d.va - d.vb : d.vb - d.va) : 0
  const suerte = campana(c.m) * B.azar * (1.38 - k.at.consistencia / 165)
  const por = [
    { txt: `le venía bien el formato por ${FAVORECE[s.ident]}`, v: especial },
    { txt: k.forma > 50 ? 'llegaba en gran forma' : 'llegaba fuera de forma', v: (k.forma - 52) * B.forma },
    { txt: k.conf > 52 ? 'venía con la confianza alta' : 'venía con dudas', v: (k.conf - 52) * B.confianza },
    { txt: 'acusó el cansancio', v: -k.fat * B.fatiga },
    { txt: k.at.mentalidad > 64 ? 'aguantó la presión' : 'la presión le pudo', v: ((k.at.mentalidad - 64) / 100) * B.presion * s.presion },
    { txt: 'le falta experiencia en escenarios así', v: -Math.max(0, s.presion * 60 - k.exp) * 0.06 },
    { txt: 'la rivalidad le encendió', v: tipo * B.rivalidad * (k.per === 'rebelde' || k.per === 'mediatico' ? 1.4 : 0.8) },
    { txt: previas > 0 ? 'le tiene tomada la medida' : 'se le atraganta este rival', v: lim(previas, -3, 3) * 0.6 },
    { txt: 'jugaba en casa', v: s.pais && mercadoDe(f.country) === s.pais ? 1 : 0 },
    { txt: suerte > 0 ? 'tuvo un día inspirado' : 'no tuvo su día', v: suerte },
  ]
  return { valor: f.nivel + por.reduce((a, x) => a + x.v, 0), por }
}
const motivos = (a: Actuacion, signo: number): string[] => a.por.filter((x) => x.v * signo > 1.2).sort((x, y) => Math.abs(y.v) - Math.abs(x.v)).slice(0, 2).map((x) => x.txt)
/** Nota de 0 a 10 de una actuación. */
export const notaDe = (valor: number): number => r1(lim((valor - 24) / 8, 0, 10))

/** De las que se recuerdan: los dos en lo más alto y sin apenas distancia. */
export const esHistorica = (a: number, b: number): boolean => Math.min(a, b) >= P.batalla.historica && Math.abs(a - b) < 0.3

function votar(c: Ctx, j: Juez, fa: Persona, fb: Persona, dif: number): number {
  const gusto = (f: Persona): number => (j.gustos.includes(f.style ?? '') ? 1.7 : 0) + (j.sesgo === f.country ? 1.5 : 0)
  return dif + gusto(fa) - gusto(fb) + campana(c.m) * P.batalla.juez * (1.5 - j.cons / 100)
}

/** Una batalla entera: actuaciones, jurado, réplica y polémica si la hay. No cambia a nadie: solo dice qué pasó. */
export function batalla(c: Ctx, a: string, b: string, s: Situacion): Combate {
  const fa = c.persona(a), fb = c.persona(b), ka = c.m.carreras[a], kb = c.m.carreras[b]
  if (!fa || !fb || !ka || !kb) throw new Error('Falta alguien en la batalla')
  const A = actuacion(c, fa, ka, b, s), B = actuacion(c, fb, kb, a, s)
  const votos = s.jueces.length ? s.jueces.map((j) => votar(c, j, fa, fb, A.valor - B.valor)) : [A.valor - B.valor]
  let saldo = media(votos)
  const replica = Math.abs(saldo) < P.batalla.replica
  if (replica) saldo += ((ka.at.improvisacion + ka.at.mentalidad - kb.at.improvisacion - kb.at.mentalidad) / 2) * 0.08 + campana(c.m) * 2.4
  const ganaA = saldo >= 0
  const aFavor = votos.filter((v) => v >= 0 === ganaA).length
  const real = (A.valor - B.valor) * (ganaA ? 1 : -1)
  const [w, l] = ganaA ? [fa, fb] : [fb, fa]
  const [W, L] = ganaA ? [A, B] : [B, A]
  const m: Combate = { a, b, w: w.id, pa: notaDe(A.valor), pb: notaDe(B.valor), r: s.ronda, por: motivos(W, 1), ea: motivos(L, -1) }
  if (s.jueces.length) m.votos = `${Math.max(aFavor, replica ? Math.ceil(votos.length / 2) : 1)}-${votos.length - Math.max(aFavor, replica ? Math.ceil(votos.length / 2) : 1)}`
  if (replica) m.replica = true
  if (l.nivel - w.nivel >= P.batalla.sorpresa) m.sorpresa = true
  if (real < -3.2) m.polemica = true
  if (esHistorica(m.pa, m.pb)) m.historica = true
  return m
}
