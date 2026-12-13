import type { Competencia, Ctx, Mundo, Organizacion, Persona } from '../../src/mundo/tipos'
import { cargarJuego, type Juego } from '../juego'
// @ts-expect-error: módulo de pruebas sin tipos
import { completarLigas, jugarTemporada } from '../escenarios.mjs'

export interface Partida { g: Juego; m: () => Mundo; ctx: () => Ctx; temporada: (ligas?: string[], alDia?: () => void, alPreparar?: () => void) => void; gente: () => Persona[] }

/** Una partida de verdad con el mundo enchufado, igual que en la aplicación. */
export async function partida(semilla = 7, o: { modo?: string; estrellas?: number; dinero?: number } = {}): Promise<Partida> {
  const g = await cargarJuego(semilla)
  const { activarMundo, contexto } = await import('../../src/mundo/conexion')
  activarMundo()
  g.state.ui.slot = 1
  g.state.ui.gameMode = o.modo ?? 'empresario'
  if (o.modo === 'sandbox') g.unlockSandbox()
  g.crearPartida('Prueba')
  g.state.mundo.azar = semilla * 7919
  if (o.estrellas) g.state.company.stars = o.estrellas
  if (o.dinero) g.state.company.money = o.dinero
  const temporada = (ligas = ['fms_espana'], alDia = () => {}, alPreparar = () => {}): void => {
    const s = g.cur()
    for (const k of ligas) if (!s.activeKeys.includes(k)) g.toggleLeague(k)
    alPreparar()
    completarLigas(g, (o.dinero ?? 0) < 1e6)
    g.startSeason()
    if (s.phase !== 'live') throw new Error(`La temporada ${s.year} no arranca: ${g.preseasonIssues(s).join(' ')}`)
    jugarTemporada(g, alDia)
    g.nextSeason()
  }
  return { g, m: () => g.state.mundo as Mundo, ctx: () => contexto(), temporada, gente: () => g.state.freestylers as Persona[] }
}
export const vivas = (m: Mundo): Competencia[] => m.comps.filter((k) => k.activa)
export const orgsVivas = (m: Mundo): Organizacion[] => m.orgs.filter((o) => o.activa)
