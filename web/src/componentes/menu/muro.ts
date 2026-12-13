import { photoOf } from '../../juego/datos/constantes.js'
import { dbList } from '../../juego/nucleo/base-de-datos.js'

export interface Cara { nombre: string; foto: string; turno: number }

interface Competidor { name: string; fama: number; photo: string | null }

/** Los más conocidos con foto, repartidos en columnas. `turno` es el orden en que se encienden. */
export function carasDelMuro(columnas: number, porColumna: number): Cara[][] {
  const total = columnas * porColumna
  const conocidos = (dbList() as Competidor[])
    .flatMap((c) => { const foto = photoOf(c) as string | null; return foto ? [{ ...c, foto }] : [] })
    .sort((a, b) => b.fama - a.fama).slice(0, total)
  const salto = columnas * 2 + 1   // así dos seguidos no caen uno al lado del otro
  return Array.from({ length: columnas }, (_, col) =>
    conocidos
      .map((c, i) => ({ c, i }))
      .filter(({ i }) => i % columnas === col)
      .map(({ c, i }) => ({ nombre: c.name, foto: c.foto, turno: (i * salto) % total })))
}
