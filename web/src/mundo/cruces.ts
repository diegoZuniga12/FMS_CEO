import { lim } from './azar'
import { mercadoDe } from './datos/ciudades'
import { NOMBRE_ATRIBUTO } from './datos/textos'
import { duelo, hoy, nombreDe } from './nucleo'
import { NOMBRE_RELACION } from './registro'
import { ATRIBUTOS, type Ctx } from './tipos'

/**
 * Cómo de bueno es un cruce. Lo miran dos departamentos con ojos distintos:
 * el deportivo quiere igualdad y calidad; marketing, nombres e historia que contar.
 */
export interface ValorCruce { a: string; b: string; deportivo: number; marketing: number; total: number; razones: { de: 'deportivo' | 'marketing'; txt: string; v: number }[] }

export function valorarCruce(c: Ctx, a: string, b: string): ValorCruce {
  const fa = c.persona(a), fb = c.persona(b), ka = c.m.carreras[a], kb = c.m.carreras[b]
  if (!fa || !fb || !ka || !kb) return { a, b, deportivo: 0, marketing: 0, total: 0, razones: [] }
  const d = duelo(c.m, a, b)
  const dif = Math.abs(fa.nivel - fb.nivel)
  const cruces = d ? d.va + d.vb : 0
  const reciente = d && hoy(c) - d.ult < 120
  const clave = [...ATRIBUTOS].sort((x, y) => Math.abs(ka.at[y] - kb.at[y]) - Math.abs(ka.at[x] - kb.at[x]))[0]!
  const deportivo = [
    { txt: dif <= 4 ? 'Nivel muy parejo' : dif >= 12 ? 'Demasiada diferencia de nivel' : 'Nivel parecido', v: 34 - dif * 3.2 },
    { txt: (fa.nivel + fb.nivel) / 2 >= 62 ? 'Calidad de los dos' : 'Nivel bajo', v: ((fa.nivel + fb.nivel) / 2 - 62) * 1.1 }, { txt: (ka.forma + kb.forma) / 2 >= 50 ? 'Llegan en forma' : 'Llegan en mala racha', v: ((ka.forma + kb.forma) / 2 - 50) * 0.25 },
    { txt: fa.style === fb.style ? 'Estilos iguales' : `Choque de estilos, sobre todo en ${NOMBRE_ATRIBUTO[clave].toLowerCase()}`, v: fa.style === fb.style ? -4 : 7 },
    { txt: cruces ? 'Ya se conocen: hay cuentas pendientes' : 'Nunca se han cruzado', v: cruces ? Math.min(6, cruces * 2) : 5 }, { txt: 'Se han cruzado hace muy poco', v: reciente ? -16 : 0 },
  ]
  const riv = d?.riv ?? 0
  const marketing = [
    { txt: Math.max(fa.fama, fb.fama) >= 50 ? 'Nombres que venden' : 'Nombres poco conocidos', v: (Math.max(fa.fama, fb.fama) * 0.6 + Math.min(fa.fama, fb.fama) * 0.4 - 50) * 1.05 },
    { txt: d?.tipo ? NOMBRE_RELACION[d.tipo] : 'Sin historia previa', v: riv * 0.4 + (d?.tipo === 'clasico' ? 8 : d?.tipo === 'mentor' ? 5 : 0) }, { txt: ((fa.hype ?? 40) + (fb.hype ?? 40)) / 2 >= 45 ? 'Suenan mucho en redes' : 'Poco ruido en redes', v: (((fa.hype ?? 40) + (fb.hype ?? 40)) / 2 - 45) * 0.2 },
    { txt: mercadoDe(fa.country) === mercadoDe(fb.country) ? 'Duelo local' : 'Duelo entre países', v: mercadoDe(fa.country) === mercadoDe(fb.country) ? 2 : 6 }, { txt: 'Polémica pendiente de resolver', v: (d?.pol ?? 0) * 6 }, { txt: 'Público cansado de verlo', v: reciente ? -14 : 0 },
  ]
  const suma = (l: { v: number }[]): number => Math.round(lim(l.reduce((s, x) => s + x.v, 0)))
  const D = suma(deportivo), M = suma(marketing)
  const razones = [...deportivo.map((x) => ({ ...x, de: 'deportivo' as const })), ...marketing.map((x) => ({ ...x, de: 'marketing' as const }))].filter((x) => Math.abs(x.v) >= 4).sort((x, y) => Math.abs(y.v) - Math.abs(x.v))
  return { a, b, deportivo: D, marketing: M, total: Math.round(D * 0.5 + M * 0.5), razones }
}
/** Duelos con más historia del mundo, para proponer revanchas. */
export function grandesRivalidades(c: Ctx, n = 12): { a: string; b: string; riv: number; va: number; vb: number; tipo?: string; txt: string }[] {
  return Object.values(c.m.duelos).filter((d) => d.riv >= 25 && !c.m.carreras[d.a]?.retiro && !c.m.carreras[d.b]?.retiro).sort((x, y) => y.riv - x.riv).slice(0, n)
    .map((d) => ({ a: d.a, b: d.b, riv: d.riv, va: d.va, vb: d.vb, tipo: d.tipo, txt: `${nombreDe(c, d.a)} ${d.va}-${d.vb} ${nombreDe(c, d.b)}` }))
}
