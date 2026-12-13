import { campana, entre, lim, prob } from './azar'
import { activos, hito, noticia } from './nucleo'
import { moverFama } from './registro'
import type { Carrera, Ctx, Persona } from './tipos'

/** Lo que suena: miles de oyentes al mes, según el talento, el empeño, la fama y un poco de suerte. */
function lanzar(c: Ctx, f: Persona, k: Carrera): void {
  const M = k.musica
  const calidad = M.n * 0.6 + f.fama * 0.25 + M.foco * 0.15 + campana(c.m) * 14
  const impacto = Math.max(0, calidad - 32) ** 1.9 * 12
  M.oy = Math.round(M.oy * 0.9 + impacto)
  M.n = lim(M.n + entre(c.m, 0.2, 1.4) * (1 - M.n / 110))
  if (calidad < 72) return
  M.foco = lim(M.foco + 12)
  moverFama(c, f, 2.2)
  hito(c, k, 'musica', `Pega un tema con ${Math.round(M.oy / 1000).toLocaleString('es-ES')} mil oyentes al mes`)
  noticia(c, 'musica', f.fama > 80 ? 2 : 1, `${f.name} lo peta con un tema nuevo: ${Math.round(M.oy / 1000).toLocaleString('es-ES')} mil oyentes al mes.`, { f: f.id })
}
export function mesMusica(c: Ctx): void {
  for (const { f, k } of activos(c)) if (k.musica.foco > 14 && prob(c.m, 0.03 + k.musica.foco / 900)) lanzar(c, f, k)
  for (const f of c.retirados) { const k = c.m.carreras[f.id]; if (k?.retiro?.oficio === 'musica' && c.anio - k.retiro.a < 8 && prob(c.m, 0.05)) lanzar(c, f, k) }
}
/** Cada año cada cual decide cuánto tira por la música. Puede volver a centrarse en las batallas. */
export function anioMusica(c: Ctx, f: Persona, k: Carrera): void {
  const M = k.musica
  const tira = (k.meta === 'musica' ? 5 : -2) + Math.min(10, M.oy / 25000) - k.t.ti * 3 + campana(c.m) * 5
  const antes = M.foco
  M.foco = lim(M.foco + tira, 0, 95)
  M.oy = Math.round(M.oy * 0.8)
  if (antes <= 60 && M.foco > 60 && f.fama > 72) noticia(c, 'musica', 2, `${f.name} reduce sus batallas para centrarse en la música.`, { f: f.id })
  if (antes > 60 && M.foco <= 60 && f.fama > 72) noticia(c, 'musica', 2, `${f.name} vuelve a poner las batallas por delante de la música.`, { f: f.id })
}
