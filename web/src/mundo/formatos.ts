import { mezclar } from './azar'
import { batalla, type Situacion } from './batalla'
import { nombreDe } from './nucleo'
import { registrar } from './registro'
import type { Combate, Competencia, Ctx, Edicion, Juez } from './tipos'

/** Cómo se juega cada formato. Solo juegan y apuntan batallas: el dinero y el prestigio van aparte. */
const RONDAS: Record<number, string> = { 16: 'Octavos', 8: 'Cuartos', 4: 'Semifinal', 2: 'Final' }
export const eco = (k: Pick<Competencia, 'pop'>): number => Math.min(1.4, 0.15 + (k.pop / 100) * 1.15)

export function situacion(c: Ctx, k: Competencia, ed: Edicion, ronda: string, presion: number): Situacion {
  const jueces = ed.jueces.map((id) => c.m.jueces.find((j) => j.id === id)).filter((j): j is Juez => !!j)
  return { ident: k.ident, ronda, presion, pais: k.pais ?? undefined, jueces }
}
function jugar(c: Ctx, k: Competencia, ed: Edicion, a: string, b: string, ronda: string, presion: number): Combate {
  const x = batalla(c, a, b, situacion(c, k, ed, ronda, presion))
  registrar(c, x, { tier: k.tier, eco: eco(k), ronda: ronda === 'Final' ? 'final' : ronda === 'Semifinal' ? 'semi' : undefined })
  ed.bats.push(x)
  return x
}

/** Cabezas de serie repartidos: los mejores no se cruzan hasta el final. */
export function sembrar(c: Ctx, ids: readonly string[]): string[] {
  const porElo = [...ids].sort((a, b) => (c.m.carreras[b]?.elo ?? 0) - (c.m.carreras[a]?.elo ?? 0))
  const n = ids.length, cabezas = porElo.slice(0, n / 4), resto = mezclar(c.m, porElo.slice(n / 4))
  const orden: (string | null)[] = Array<string | null>(n).fill(null)
  const puestos = n === 16 ? [0, 12, 8, 4] : n === 8 ? [0, 6] : [0]
  cabezas.forEach((id, i) => { orden[puestos[i] ?? i] = id })
  return orden.map((x) => x ?? resto.shift()!)
}
export function eliminacion(c: Ctx, k: Competencia, ed: Edicion): void {
  let vivos = sembrar(c, ed.parts)
  const base = k.prest / 130
  while (vivos.length > 1) {
    const ronda = RONDAS[vivos.length] ?? `Ronda de ${vivos.length}`
    const pasan: string[] = []
    for (let i = 0; i < vivos.length; i += 2) {
      const x = jugar(c, k, ed, vivos[i]!, vivos[i + 1]!, ronda, base + (vivos.length === 2 ? 0.3 : vivos.length === 4 ? 0.15 : 0))
      pasan.push(x.w)
      if (vivos.length === 2) ed.sub = x.w === x.a ? x.b : x.a
    }
    vivos = pasan
  }
  ed.camp = vivos[0]
}

/** Una jornada de liga: todos contra todos por el método del círculo. */
export function jornadaLiga(c: Ctx, k: Competencia, ed: Edicion, j: number): void {
  const n = ed.parts.length
  const rueda = [ed.parts[0]!, ...Array.from({ length: n - 1 }, (_, i) => ed.parts[1 + ((i + j) % (n - 1))]!)]
  const tabla = (ed.tabla ??= Object.fromEntries(ed.parts.map((id) => [id, [0, 0, 0] as [number, number, number]])))
  for (let i = 0; i < n / 2; i++) {
    const x = jugar(c, k, ed, rueda[i]!, rueda[n - 1 - i]!, `Jornada ${j + 1}`, k.prest / 150 + (j >= k.fechas - 2 ? 0.12 : 0))
    const pierde = x.w === x.a ? x.b : x.a
    const dif = Math.abs(x.pa - x.pb)
    const W = tabla[x.w]!, L = tabla[pierde]!
    W[0]++; W[1] += x.replica ? 2 : 3; W[2] += dif
    L[0]++; L[1] += x.replica ? 1 : 0; L[2] -= dif
  }
  if (j === ed.dias.length - 1) { const orden = clasificacion(ed); ed.camp = orden[0]; ed.sub = orden[1] }
}
export const clasificacion = (ed: Edicion): string[] => Object.entries(ed.tabla ?? {}).sort(([, a], [, b]) => b[1] - a[1] || b[2] - a[2]).map(([id]) => id)

/** Equipos por país de tres: gana el cruce quien se lleve dos batallas. */
export function equipos(c: Ctx, k: Competencia, ed: Edicion): void {
  const porPais = new Map<string, string[]>()
  for (const id of ed.parts) { const p = c.persona(id)!.country; porPais.set(p, [...(porPais.get(p) ?? []), id]) }
  let vivos = mezclar(c.m, [...porPais.keys()])
  while (vivos.length > 1) {
    const pasan: string[] = []
    const ronda = RONDAS[vivos.length] ?? 'Primera ronda'
    for (let i = 0; i < vivos.length; i += 2) {
      const A = vivos[i]!, B = vivos[i + 1]
      if (!B) { pasan.push(A); continue }
      const ea = mezclar(c.m, porPais.get(A)!), eb = mezclar(c.m, porPais.get(B)!)
      let va = 0
      for (let j = 0; j < 3; j++) if (jugar(c, k, ed, ea[j]!, eb[j]!, ronda, k.prest / 140 + (vivos.length === 2 ? 0.25 : 0)).w === ea[j]) va++
      pasan.push(va >= 2 ? A : B)
      if (vivos.length === 2) ed.sub = va >= 2 ? B : A
    }
    vivos = pasan
  }
  ed.equipo = vivos[0]
  // el mejor del equipo campeón se lleva el reconocimiento individual
  const suyos = porPais.get(ed.equipo!) ?? []
  ed.camp = [...suyos].sort((a, b) => ganadas(ed, b) - ganadas(ed, a))[0]
}
const ganadas = (ed: Edicion, id: string): number => ed.bats.reduce((n, x) => n + (x.w === id ? 1 + (x.a === id ? x.pa : x.pb) / 20 : 0), 0)

/** Cartelera de cruces sueltos. Gana la noche quien mejor nota saque. */
export function cartelera(c: Ctx, k: Competencia, ed: Edicion): void {
  const cruces: [string, string][] = []
  const libres = mezclar(c.m, ed.parts)
  while (libres.length > 1) cruces.push([libres.pop()!, libres.pop()!])
  cruces.forEach(([a, b], i) => jugar(c, k, ed, a, b, i === 0 ? 'Cruce estelar' : `Cruce ${i + 1}`, k.prest / 150 + (i === 0 ? 0.15 : 0)))
  const mejor = [...ed.bats].sort((x, y) => nota(y) - nota(x))[0]
  ed.camp = mejor?.w
}
const nota = (x: Combate): number => (x.w === x.a ? x.pa : x.pb)
export const resumenFinal = (c: Ctx, ed: Edicion): string => (ed.equipo ? `${ed.equipo}, con ${nombreDe(c, ed.camp)} de figura,` : nombreDe(c, ed.camp))
