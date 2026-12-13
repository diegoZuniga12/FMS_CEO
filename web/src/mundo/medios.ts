import { campana, conPeso, entre, lim, mezclar, prob } from './azar'
import { mercadoDe } from './datos/ciudades'
import { STREAMERS_MUNDO } from './datos/textos'
import { coma, hoy, nombreDe, noticia } from './nucleo'
import { moverFama, moverHype } from './registro'
import type { Combate, Competencia, Ctx, Edicion, Reaccion, Streamer } from './tipos'

const MAX_REACCIONES = 90
export const streamersIniciales = (): Streamer[] => STREAMERS_MUNDO.map((s) => ({ ...s, crec: 0, op: {}, racha: 0 }))

/** Lo que ha pasado de verdad y de lo que se puede hablar. `tono` de -1 a 1. */
interface Hecho { que: string; tono: number; peso: number; f?: string; c?: string; bueno: string[]; malo: string[]; por: string }

const frase = (l: string[], vez: number): string => l[vez % l.length]!

function hechosDe(c: Ctx, k: Competencia, ed: Edicion): Hecho[] {
  const l: Hecho[] = []
  const n = (id: string): string => nombreDe(c, id)
  if (ed.camp) {
    const suyas = ed.bats.filter((b) => b.w === ed.camp)
    const nota = suyas.length ? suyas.reduce((a, b) => a + (b.a === ed.camp ? b.pa : b.pb), 0) / suyas.length : 6
    l.push({ que: 'campeon', tono: lim((nota - 6) / 2.4, -0.7, 1), peso: 3, f: ed.camp, c: k.id, por: `media de ${coma(nota)} en sus batallas`, bueno: [`${n(ed.camp)} ha ganado ${k.nombre} a lo grande.`, `Muy merecido lo de ${n(ed.camp)} en ${k.nombre}.`, `Ahora mismo hay que hablar de ${n(ed.camp)}: ${k.nombre} no ha sido casualidad.`], malo: [`${n(ed.camp)} gana ${k.nombre}, pero sin convencer.`, `A ${n(ed.camp)} le ha valido con lo justo para llevarse ${k.nombre}.`] })
  }
  const pol = ed.bats.find((b) => b.polemica)
  if (pol) { const pierde = pol.w === pol.a ? pol.b : pol.a; l.push({ que: 'polemica', tono: -0.8, peso: 3.4, f: pierde, c: k.id, por: `votación ${pol.votos ?? 'dividida'} contra quien mejor lo hizo`, bueno: [`El jurado de ${k.nombre} tenía una papeleta difícil con ${n(pierde)} y ${n(pol.w)}.`], malo: [`A ${n(pierde)} le han robado la batalla contra ${n(pol.w)} en ${k.nombre}.`, `He vuelto a ver ${n(pierde)} contra ${n(pol.w)} y sigo sin entender la votación.`] }) }
  const sor = ed.bats.find((b) => b.sorpresa)
  if (sor) l.push({ que: 'sorpresa', tono: 0.6, peso: 2, f: sor.w, c: k.id, por: 'ganó a alguien muy superior sobre el papel', bueno: [`Nadie contaba con ${n(sor.w)} y ha dado la campanada en ${k.nombre}.`, `Apuntad el nombre de ${n(sor.w)} después de lo de ${k.nombre}.`], malo: [`Lo de ${n(sor.w)} en ${k.nombre} es más un mal día del rival que otra cosa.`] })
  const his = ed.bats.find((b) => b.historica)
  if (his) l.push({ que: 'historica', tono: 1, peso: 4, f: his.w, c: k.id, por: 'las dos actuaciones rozaron el diez', bueno: [`${n(his.a)} contra ${n(his.b)}: de las mejores batallas que he visto nunca.`, `Poneos ya ${n(his.a)} contra ${n(his.b)}, en ${k.nombre}.`], malo: [`Muy buena la de ${n(his.a)} y ${n(his.b)}, aunque ya se está exagerando.`] })
  l.push({ que: 'evento', tono: lim((ed.nota - 6.1) / 1.8, -1, 1), peso: 1.5, c: k.id, por: `nota media de ${coma(ed.nota)} y ${ed.asist.toLocaleString('es-ES')} personas`, bueno: [`${k.nombre} ha montado un eventazo.`, `Así se organiza un evento. Muy bien ${k.nombre}.`], malo: [`${k.nombre} se ha quedado muy corta este año.`, `Esperaba bastante más de ${k.nombre}.`] })
  return l
}

/** Opinión de un streamer sobre algo que ha pasado: sale del hecho, de sus gustos, de lo que ya pensaba y de cómo es. */
export function opinar(c: Ctx, s: Streamer, h: Hecho, vez = 0): Reaccion {
  const sujeto = h.f ?? h.c ?? ''
  const estilo = h.f ? c.persona(h.f)?.style : undefined
  const gusto = estilo && s.gustos.includes(estilo) ? 0.22 : 0
  const caracter = { critico: -0.18, entusiasta: 0.2, neutral: 0, provocador: -0.08 }[s.per]
  const paisano = h.f && mercadoDe(c.persona(h.f)?.country ?? '') === mercadoDe(s.pais) ? 0.12 : 0
  let tono = h.tono * (0.6 + s.conoc / 250) + gusto + caracter + paisano + (s.op[sujeto] ?? 0) / 260 + campana(c.m) * (0.42 - s.conoc / 300)
  // sin motivo nuevo nadie encadena críticas: después de varias seguidas, o hay algo grave o se modera
  if (s.racha <= -3 && h.tono > -0.6) tono = Math.max(tono, entre(c.m, -0.05, 0.35))
  if (s.racha >= 5 && h.tono < 0.8) tono = Math.min(tono, entre(c.m, -0.2, 0.25))
  tono = lim(tono, -1, 1)
  s.racha = tono < -0.15 ? Math.min(-1, s.racha - 1) : tono > 0.15 ? Math.max(1, s.racha + 1) : 0
  s.op[sujeto] = Math.round(lim((s.op[sujeto] ?? 0) * 0.9 + tono * 16, -100, 100))
  return { abs: hoy(c), s: s.id, tono: Math.round(tono * 100) / 100, txt: frase(tono > -0.1 ? h.bueno : h.malo, vez), por: h.por, f: h.f, c: h.c }
}

function efecto(c: Ctx, s: Streamer, r: Reaccion, k: Competencia): void {
  const alcance = Math.min(1.5, s.aud / 350) * (0.5 + s.cred / 200)
  const f = r.f ? c.persona(r.f) : undefined
  if (f) { moverHype(f, r.tono * 2.4 * alcance); moverFama(c, f, Math.max(-0.25, r.tono * 0.5) * alcance) }
  k.pop = lim(k.pop + r.tono * 0.28 * alcance)
  if (r.tono < -0.4) k.cred = lim(k.cred - 0.25 * alcance * (s.cred / 70))
  s.crec += (s.contenido === 'polemica' ? Math.abs(r.tono) : 0.5) * 0.35
}

/** Después de un evento, algunos streamers lo comentan. Los que no lo han visto, no hablan. */
export function reaccionar(c: Ctx, k: Competencia, ed: Edicion): void {
  const hechos = hechosDe(c, k, ed)
  const paisEv = ed.ciudad ? k.pais : null
  const interesados = c.m.streamers.filter((s) => prob(c.m, lim(0.1 + (k.pop / 100) * 0.5 + (paisEv && mercadoDe(s.pais) === mercadoDe(paisEv) ? 0.3 : 0), 0, 0.9)))
  const dicho = new Map<string, number>()
  for (const s of mezclar(c.m, interesados).slice(0, 4)) {
    // cada canal busca su tema: solo se repite cuando ya no queda nada nuevo que contar
    const nuevos = hechos.filter((x) => !dicho.has(x.que))
    const h = conPeso(c.m, nuevos.length ? nuevos : hechos, (x) => x.peso * (s.contenido === 'polemica' && x.que === 'polemica' ? 2.5 : 1) * (s.contenido === 'analisis' && x.que === 'campeon' ? 1.5 : 1))
    const r = opinar(c, s, h, dicho.get(h.que) ?? 0)
    dicho.set(h.que, (dicho.get(h.que) ?? 0) + 1)
    c.m.reacciones.unshift(r)
    efecto(c, s, r, k)
    if (h.que === 'polemica' && r.tono < -0.5 && s.aud > 180) noticia(c, 'polemica', 1, `${s.nombre} carga contra el jurado de ${k.nombre}: «${r.txt}»`, { f: h.f, c: k.id })
  }
  if (c.m.reacciones.length > MAX_REACCIONES) c.m.reacciones.length = MAX_REACCIONES
}

/** Lo que ha dicho un streamer de una jornada de las FMS: ya ha movido el hype y las visitas, aquí queda su opinión. */
export function comentarJornada(c: Ctx, s: Streamer, k: Competencia, jornada: number, bien: boolean): void {
  s.op[k.id] = Math.round(lim((s.op[k.id] ?? 0) * 0.9 + (bien ? 12 : -12), -100, 100))
  k.pop = lim(k.pop + (bien ? 0.15 : -0.15))
  c.m.reacciones.unshift({ abs: hoy(c), s: s.id, tono: bien ? 0.6 : -0.6, txt: bien ? `Gran jornada ${jornada} de ${k.nombre}. Así da gusto.` : `La jornada ${jornada} de ${k.nombre} me ha dejado frío.`, por: `vio la jornada ${jornada} en directo`, c: k.id })
  if (c.m.reacciones.length > MAX_REACCIONES) c.m.reacciones.length = MAX_REACCIONES
}

/** Cada mes cambian las audiencias y las opiniones viejas se enfrían. */
export function mesMedios(c: Ctx): void {
  for (const s of c.m.streamers) {
    const techo = s.aud > 600 ? -0.02 : 0.004
    s.aud = Math.round(lim(s.aud * (1 + techo + lim(s.crec, -2, 4) / 140 + campana(c.m) * 0.02), 4, 1600))
    s.crec *= 0.5
    for (const [id, v] of Object.entries(s.op)) { const n = Math.round(v * 0.94); if (Math.abs(n) < 4) delete s.op[id]; else s.op[id] = n }
  }
}
/** Un streamer que pierde casi todo su público lo deja, y llega gente nueva. */
export function anioMedios(c: Ctx): void {
  const caidos = c.m.streamers.filter((s) => s.aud < 12)
  for (const s of caidos) noticia(c, 'medios', 1, `${s.nombre} deja de hacer directos de freestyle.`)
  c.m.streamers = c.m.streamers.filter((s) => s.aud >= 12)
}
/** Opinión media de los medios sobre alguien o algo, de -100 a 100. */
export function opinionDe(c: Ctx, id: string): number {
  const l = c.m.streamers.filter((s) => s.op[id] != null)
  const peso = l.reduce((a, s) => a + s.aud, 0)
  return peso ? Math.round(l.reduce((a, s) => a + s.op[id]! * s.aud, 0) / peso) : 0
}
export function tendencia(m: Ctx['m'], desde: number): Combate[] { return m.comps.flatMap((k) => (k.ed?.fin && k.ed.a * 366 + (k.ed.dias.at(-1) ?? 0) >= desde ? k.ed.bats.filter((b) => b.historica || b.polemica) : [])) }
