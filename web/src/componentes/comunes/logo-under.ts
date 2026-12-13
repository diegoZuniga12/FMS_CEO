import { udef } from '../../juego/competiciones/under.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'

export interface DefinicionUnder { name: string; short?: string; color?: string; logo?: string; u2?: boolean }

export const definicionUnder = (clave: string): DefinicionUnder => udef(clave) as DefinicionUnder

const LETRAS = 4
const tamanoLetra = (letras: number): number => (letras <= 2 ? 52 : letras === 3 ? 42 : 34)

// competiciones sin logo propio: una insignia con sus siglas
function insignia({ short, color }: DefinicionUnder): string {
  const siglas = (short ?? '').slice(0, LETRAS)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="24" fill="${color || '#333'}"/><text x="64" y="64" dy=".35em" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${tamanoLetra(siglas.length)}" fill="#fff">${siglas}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

/** Logo de una competición under. */
export function logoUnder(clave: string): string | null {
  const def = udef(clave) as DefinicionUnder | undefined
  const imagen = (EXTRA_IMG as Record<string, string>)[def?.logo || clave]
  return imagen || (def?.u2 ? insignia(def) : null)
}
