import { lim, media, prob } from './azar'
import { cerrarCarreras, debuts, empezarTemporada, enfriarRivalidades, nuevasRelaciones, regresos, retiradas } from './relevo'
import { semana } from './carreras'
import { cerrarPrestigio, repartirAtencion } from './cierre'
import { anioCompania, diaCompania, mesCompania, semanaCompania } from './compania'
import { circuitos, diaCompetencias, planificarAnio, programar } from './competencias'
import { MERCADOS } from './datos/semillas'
import { anioMedios, mesMedios } from './medios'
import { mesMusica } from './musica'
import { activos, esFms, hoy, mesDe, noticia } from './nucleo'
import { anioOrganizaciones, fundarOrganizaciones, mesOrganizaciones } from './organizaciones'
import { mesMercados } from './publico'
import { cerrarRankings, salonDeLaFama } from './rankings'
import type { Ctx } from './tipos'

/** Un día del mundo. Lo llama el juego cada vez que pasa un día de la temporada. */
export function pasarDia(c: Ctx): void {
  c.m.abs = hoy(c)
  if (c.m.planeado < c.anio) planear(c)
  diaCompetencias(c)
  diaCompania(c)
  if (c.dia % 7 === 0) { for (const { f, k } of activos(c)) semana(c, f, k); semanaCompania(c) }
  if (c.dia > 0 && mesDe(c.dia) !== mesDe(c.dia - 1)) pasarMes(c)
}
/** Cuando la temporada arranca ya se sabe qué juega el motor de siempre: el resto lo pone en marcha el mundo. */
function planear(c: Ctx): void {
  c.m.planeado = c.anio
  for (const k of c.m.comps) {
    if (!k.activa || esFms(k)) continue
    if (k.enlace && c.enlazadas.has(k.enlace)) { if (k.ed && !k.ed.fin) k.ed = undefined; continue }
    if (k.ed?.a === c.anio) continue
    programar(c, k)
  }
}
function pasarMes(c: Ctx): void {
  mesMercados(c, MERCADOS)
  mesMedios(c)
  mesMusica(c)
  circuitos(c)
  mesOrganizaciones(c)
  mesCompania(c)
}

/** Último día: se cierran carreras, prestigio y rankings con lo que ha pasado de verdad. */
export function cerrarAnio(c: Ctx): void {
  c.m.abs = hoy(c)
  for (const k of c.m.comps) if (k.activa) cerrarPrestigio(c, k)
  repartirAtencion(c)
  mesCompania(c)
  anioCompania(c)
  cerrarRankings(c)
  cerrarCarreras(c)
  anioOrganizaciones(c)
  anioMedios(c)
  const orgs = c.m.orgs.filter((o) => o.activa), comps = c.m.comps.filter((k) => k.activa)
  const cuenta = (t: string): number => comps.filter((k) => k.tier === t).length
  c.m.pulso.push({ a: c.anio, activos: c.gente.length, debuts: 0, retiros: 0, orgs: orgs.length, comps: comps.length, caja: Math.round(media(orgs.map((o) => o.caja))), nivel: Math.round(media(c.gente.map((f) => f.nivel)) * 10) / 10, tiers: ['GOD', 'S', 'A', 'B', 'C'].map(cuenta).join('/') })
}
/** Entre temporadas: retiradas, regresos, gente nueva y organizaciones que nacen. `c.anio` ya es el año nuevo. */
export function cambiarAnio(c: Ctx, estilos: readonly string[]): void {
  c.m.abs = hoy(c)
  salonDeLaFama(c)
  const fuera = retiradas(c)
  regresos(c)
  const n = debuts(c, estilos)
  nuevasRelaciones(c)
  enfriarRivalidades(c)
  empezarTemporada(c)
  fundarOrganizaciones(c, fuera.filter(({ f, k }) => k.retiro?.oficio === 'organizador' && f.fama > 62 && prob(c.m, 0.5)).map((x) => x.f).slice(0, 1))
  for (const j of c.m.jueces) { j.pol = lim(j.pol * 0.6, 0, 20); j.rep = lim(j.rep + (62 - j.rep) * 0.04) }
  const p = c.m.pulso.at(-1)
  if (p) { p.debuts = n; p.retiros = fuera.length }
  if (fuera.length > 12) noticia(c, 'retiro', 1, `${fuera.length} freestylers dejan la competición y ${n} llegan a los circuitos.`)
  podar(c)
}
/** Programa lo que no depende del motor, para que el calendario se vea ya en pretemporada. */
export const prepararAnio = (c: Ctx): void => { planificarAnio(c); c.m.planeado = 0 }

/** Para que las carreras de 30 temporadas no pesen: de quien se fue hace mucho y pasó sin pena ni gloria solo queda el recuerdo. */
function podar(c: Ctx): void {
  const viejos = c.retirados.filter((f) => {
    const k = c.m.carreras[f.id]
    return k?.retiro && !k.fijo && c.anio - k.retiro.a > 4 && f.nuevo && f.fama < 62 && !k.hitos.some((h) => h.tipo === 'titulo') && !k.salon && !c.m.streamers.some((s) => s.deFs === f.id)
  })
  for (const f of viejos) {
    if (c.m.comps.some((k) => k.hist.some((h) => h.camp === f.id || h.sub === f.id))) continue
    c.retirados.splice(c.retirados.indexOf(f), 1)
    delete c.m.carreras[f.id]
  }
  for (const k of c.m.comps) if (!k.activa && k.ed) k.ed = undefined
}
