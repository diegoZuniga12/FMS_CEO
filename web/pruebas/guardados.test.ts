import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, test } from 'vitest'
import { cargarJuego } from './juego'

/** Lo que dejó guardado cada versión antigua del juego: tres temporadas cerradas y la cuarta a medias. */
function almacenDe(version: string) {
  const archivo = readFileSync(new URL(`./guardados/${version}.json.gz`, import.meta.url))
  const datos = new Map(Object.entries(JSON.parse(gunzipSync(archivo).toString()) as Record<string, string>))
  return {
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => { datos.set(k, String(v)) },
    removeItem: (k: string) => { datos.delete(k) },
  }
}

describe.each(['1.0', '1.2', '1.2.2'])('partida guardada con la versión %s', (version) => {
  test('abre donde se quedó, con su competidor creado', async () => {
    const g = await cargarJuego(1, almacenDe(version))
    g.migrateSlots()
    expect(g.slotMeta(1)).toMatchObject({ year: 2030, stars: 5 })
    expect(g.load(1)).toBe(true)
    expect(g.state.seasons.map((s: { year: number; phase: string }) => [s.year, s.phase])).toEqual([[2027, 'done'], [2028, 'done'], [2029, 'done'], [2030, 'live']])
    expect(g.cur().day).toBe(170)
    expect(g.state.freestylers.some((f: { name: string; custom?: boolean }) => f.name === 'Creado MC' && f.custom)).toBe(true)
  })

  test('al volver a guardar no se pierde nada', async () => {
    const g = await cargarJuego(1, almacenDe(version))
    g.migrateSlots()
    g.load(1)
    const partida = () => g.saveStr([g.state.company, g.state.freestylers, g.state.seasons])
    const antes = partida()
    g.saveNow()
    g.load(1)
    expect(partida() === antes).toBe(true) // sin toBe(antes): si falla, escribiría la partida entera
  })
})
