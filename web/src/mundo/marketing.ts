import { campana, entre, lim } from './azar'
import { mercadoDe } from './datos/ciudades'
import { alcanza, pagar } from './finanzas'
import { bien, comp, dinero, fallo, hoy, noticia } from './nucleo'
import { CANALES } from './parametros'
import { capacidad } from './personal'
import { mercado } from './publico'
import { moverFama, moverHype } from './registro'
import type { Campana, Canal, Competencia, Ctx, Resultado, Segmento } from './tipos'

/** Campañas: dinero, canal, público y país. Lo que esperas y lo que pasa no siempre coincide. */
export interface PlanCampana { canal: Canal; objetivo: Campana['objetivo']; ref?: string; pais: string; seg: Segmento; ppto: number; semanas: number }

/** Personas a las que se llegaría si todo va como dicen los datos. */
export function alcanceEsperado(c: Ctx, p: PlanCampana): number {
  const M = mercado(c, p.pais)
  const C = CANALES[p.canal]
  const bruto = (p.ppto / (C.costo * 0.055)) * C[p.seg] * (0.5 + M.seg[p.seg].eng / 110) * (0.6 + capacidad(c, 'marketing') / 110)
  const techo = M.pob * 1e6 * M.seg[p.seg].peso * (M.interes / 100) * 0.09
  return Math.round(techo * (1 - Math.exp(-bruto / techo)))
}
const topeCampanas = (c: Ctx): number => 2 + Math.floor(capacidad(c, 'marketing') / 25)
/** Cuántas campañas más puede llevar el equipo ahora mismo. */
export const campanasLibres = (c: Ctx): number => Math.max(0, topeCampanas(c) - c.m.cia.campanas.filter((x) => !x.cerrada).length)
export function lanzarCampana(c: Ctx, p: PlanCampana): Resultado {
  const { cia } = c.m
  if (!(p.ppto >= 300) || p.semanas < 1 || p.semanas > 20) return fallo('El presupuesto mínimo es de 300 € y la duración, de 1 a 20 semanas.')
  if (!campanasLibres(c)) return fallo(`Marketing no da para más de ${topeCampanas(c)} campañas a la vez.`)
  if (!alcanza(c, p.ppto)) return fallo(`No tienes ${dinero(p.ppto)}.`)
  const nombre = p.objetivo === 'marca' ? `Marca en ${p.pais}` : p.objetivo === 'talento' ? `Lanzar a ${c.persona(p.ref ?? '')?.name ?? '—'}` : `Promoción de ${comp(c.m, p.ref)?.nombre ?? '—'}`
  if (p.objetivo !== 'marca' && !p.ref) return fallo('Elige qué quieres promocionar.')
  pagar(c, 'marketing', p.ppto)
  cia.campanas.unshift({ id: c.nuevoId('x'), nombre, canal: p.canal, objetivo: p.objetivo, ref: p.ref, pais: p.pais, seg: p.seg, ppto: p.ppto, ini: hoy(c), fin: hoy(c) + p.semanas * 7, esperado: alcanceEsperado(c, p), alcance: 0 })
  if (cia.campanas.length > 60) cia.campanas.length = 60
  return bien(`En marcha: ${nombre} (${CANALES[p.canal].nombre.toLowerCase()}, ${p.semanas} semanas).`)
}
export function semanaMarketing(c: Ctx): void {
  for (const x of c.m.cia.campanas) {
    if (x.cerrada) continue
    const semanas = Math.max(1, (x.fin - x.ini) / 7)
    const paso = (x.esperado / semanas) * lim(1 + campana(c.m) * 0.28 + (capacidad(c, 'marketing') - 45) / 260, 0.25, 1.9)
    x.alcance += Math.round(paso)
    aplicar(c, x, paso)
    if (x.fin <= hoy(c)) cerrar(c, x)
  }
}
function aplicar(c: Ctx, x: Campana, personas: number): void {
  const { cia } = c.m
  const fuerza = Math.log10(1 + personas / 400)
  if (x.objetivo === 'marca') { const antes = cia.marca[x.pais] ?? 0; cia.marca[x.pais] = Math.round((antes + personas * 0.035 * (1 - antes / 900000)) * 10) / 10; cia.prest = lim(cia.prest + fuerza * 0.07) }
  if (x.objetivo === 'talento') { const f = c.persona(x.ref ?? ''); if (f) { const casa = mercadoDe(f.country) === x.pais ? 1 : 0.7; moverFama(c, f, fuerza * 0.28 * casa * (1 - f.fama / 112)); moverHype(f, fuerza * 1.1 * casa) } }
  if (x.objetivo === 'evento') { const k = comp(c.m, x.ref); if (k) { k.pop = lim(k.pop + fuerza * 0.2 * (1 - k.pop / 120)); animarFms(c, k, fuerza) } }
}
/** La promoción también se nota en el hype de quienes compiten, que es lo que mueve las visitas. */
function animarFms(c: Ctx, k: Competencia, fuerza: number): void {
  for (const f of c.gente) if (c.enMisLigas(f.id) === k.enlace) moverHype(f, fuerza * 0.55)
}
function cerrar(c: Ctx, x: Campana): void {
  const r = x.alcance / Math.max(1, x.esperado)
  x.cerrada = r > 1.15 ? 'Mejor de lo previsto' : r > 0.85 ? 'Lo previsto' : r > 0.55 ? 'Por debajo' : 'Un fracaso'
  if (r > 1.3 || r < 0.5) noticia(c, 'empresa', 1, `${x.nombre}: ${r > 1 ? 'la campaña supera lo esperado' : 'la campaña no funciona'} (${x.alcance.toLocaleString('es-ES')} personas de ${x.esperado.toLocaleString('es-ES')} previstas).`)
}
/** Lo conocida que es tu marca en un país, de 0 a 100. */
export const marcaEn = (c: Ctx, pais: string): number => Math.round(lim(Math.sqrt((c.m.cia.marca[mercadoDe(pais)] ?? 0) / 900000) * 130))
export const paisesConMarca = (c: Ctx): string[] => Object.keys(c.m.cia.marca).filter((p) => marcaEn(c, p) >= 12).sort((a, b) => marcaEn(c, b) - marcaEn(c, a))
export function mesMarca(c: Ctx): void {
  const { cia } = c.m
  for (const p of Object.keys(cia.marca)) { cia.marca[p] = Math.round(cia.marca[p]! * entre(c.m, 0.965, 0.99)); if (cia.marca[p]! < 40) delete cia.marca[p] }
}
