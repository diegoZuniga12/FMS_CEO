import { elegir, lim, mezclar } from './azar'
import { nuevaEdicion } from './competencias'
import { ciudadesDe, mercadoDe } from './datos/ciudades'
import { eliminacion } from './formatos'
import { conPermiso } from './invitaciones'
import { activos, hoy, nombreDe, noticia } from './nucleo'
import { P } from './parametros'
import { premiar } from './registro'
import type { Carrera, Competencia, Contrato, Ctx, Persona } from './tipos'

/**
 * Tus talentos no esperan a que les llamen: si llevan tres semanas sin batallar, se apuntan a la under
 * más cercana. Son noches pequeñas entre cuatro de su nivel: poco dinero, pero cada victoria les hace algo mejores.
 */
const S = P.salidas
const UNDER: Competencia = { id: 'under_local', nombre: 'Under local', siglas: 'UL', color: '#666666', org: '', pais: null, ciudad: '', ident: 'underground', formato: 'eliminacion', plazas: 4, fundada: 0, prest: 22, pop: 10, cred: 60, prod: 15, nivel: 0, tier: 'C', bolsa: 0, mes: 1, fechas: 1, activa: true, audiencia: { jovenes: 60, clasicos: 60, casuales: 20 }, causas: [], hist: [] }

/** Quien está en una de tus ligas ya tiene calendario; el resto sale si está sano, descansado y no le has pedido que pare. */
const leToca = (c: Ctx, id: string, k: Carrera): boolean =>
  !k.retiro && !k.baja && !c.enMisLigas(id) && conPermiso(c, id) && k.fat < S.cansancio && hoy(c) - k.ult >= S.descanso

function rivales(c: Ctx, f: Persona, ocupados: ReadonlySet<string>): string[] {
  const suyo = mercadoDe(f.country)
  const cerca = activos(c)
    .filter(({ f: x, k }) => x.id !== f.id && !ocupados.has(x.id) && mercadoDe(x.country) === suyo && !k.baja && k.fat < 70 && x.fama < S.famaMax && !c.enMisLigas(x.id) && conPermiso(c, x.id))
    .sort((a, b) => Math.abs(a.f.nivel - f.nivel) - Math.abs(b.f.nivel - f.nivel)).slice(0, S.cercanos)
  return mezclar(c.m, cerca).slice(0, UNDER.plazas - 1).map(({ f: x }) => x.id)
}

function salir(c: Ctx, x: Contrato, f: Persona, otros: string[]): void {
  const pais = mercadoDe(f.country), ciudad = elegir(c.m, ciudadesDe(pais))?.nombre ?? pais
  const ed = nuevaEdicion(c, [c.dia], ciudad)
  ed.parts = [f.id, ...otros]
  eliminacion(c, { ...UNDER, pais }, ed)
  const ganadas = ed.bats.filter((b) => b.w === f.id).length, gana = ed.camp === f.id
  if (gana) premiar(c, f.id, S.premio)
  x.sat = lim(x.sat + (gana ? 2 : 0.5))
  x.salida = { abs: hoy(c), txt: gana ? `Ganó la under de ${ciudad}` : ganadas ? `Finalista en la under de ${ciudad}` : `Cayó en la under de ${ciudad}` }
  if (gana) noticia(c, 'talento', 1, `${nombreDe(c, f.id)} gana la under de ${ciudad}.`, { f: f.id })
}

/** Una vez por semana: quien lleva tiempo parado sale a competir. */
export function semanaSalidas(c: Ctx): void {
  if (c.fms.pandemia) return
  const ocupados = new Set(c.m.cia.contratos.map((x) => x.f))
  for (const x of c.m.cia.contratos) {
    const f = c.persona(x.f), k = c.m.carreras[x.f]
    if (!f || !k || !leToca(c, f.id, k)) continue
    const otros = rivales(c, f, ocupados)
    if (otros.length < UNDER.plazas - 1) continue
    for (const id of otros) ocupados.add(id)
    salir(c, x, f, otros)
  }
}
