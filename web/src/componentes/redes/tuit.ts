/** Trozo del texto de un tuit: normal, o una @mención o #etiqueta. */
export interface TrozoTuit { texto: string; mencion: boolean }

const MENCIONES = /(^|\s)([@#][A-Za-z0-9_]+)/g

export function partirTuit(texto: string): TrozoTuit[] {
  const trozos: TrozoTuit[] = []
  let fin = 0
  for (const m of texto.matchAll(MENCIONES)) {
    const inicio = m.index + m[1]!.length
    trozos.push({ texto: texto.slice(fin, inicio), mencion: false }, { texto: m[2]!, mencion: true })
    fin = inicio + m[2]!.length
  }
  return [...trozos, { texto: texto.slice(fin), mencion: false }].filter((t) => t.texto)
}

/** Color de fondo, siempre el mismo para cada cuenta, cuando no tiene foto. */
export function colorCuenta(cuenta: string): string {
  const tono = [...cuenta].reduce((suma, c) => suma + c.charCodeAt(0), 0) % 360
  return `hsl(${tono} 45% 38%)`
}

/** Trazos de los iconos de X. */
export const ICONOS_X = {
  insignia: 'M22.25 12c0-1.43-.88-2.67-2.19-3.34.46-1.39.2-2.9-.81-3.91s-2.52-1.27-3.91-.81c-.66-1.31-1.91-2.19-3.34-2.19s-2.67.88-3.33 2.19c-1.4-.46-2.91-.2-3.92.81s-1.26 2.52-.8 3.91C2.63 9.33 1.75 10.57 1.75 12s.88 2.67 2.19 3.34c-.46 1.39-.2 2.9.81 3.91s2.52 1.26 3.91.81c.67 1.31 1.91 2.19 3.34 2.19s2.68-.88 3.34-2.19c1.39.46 2.9.2 3.91-.81s1.27-2.52.81-3.91c1.31-.67 2.19-1.91 2.19-3.34z',
  visto: 'M10.54 16.2 6.8 12.46l1.41-1.42 2.26 2.26 4.8-5.23 1.47 1.36z',
  respuestas: 'M1.75 10c0-4.42 3.58-8 8-8h4.37c4.42 0 8.13 3.58 8.13 8 0 4.42-3.58 8-8 8H14l-5.5 3.5V18h-.88c-3.6 0-5.87-3.3-5.87-8zm8-6c-3.31 0-6 2.69-6 6 0 3.03 1.78 6 3.88 6h2.37v1.82L13.4 16h.85c3.31 0 6-2.69 6-6s-2.79-6-6.13-6z',
  retuits: 'M4.5 3.88l4.43 4.14-1.36 1.46L5.5 7.55V16c0 1.1.9 2 2 2H13v2H7.5c-2.21 0-4-1.79-4-4V7.55L1.43 9.48.07 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.21 0 4 1.79 4 4v8.45l2.07-1.93 1.36 1.46-4.43 4.14-4.43-4.14 1.36-1.46 2.07 1.93V8c0-1.1-.9-2-2-2z',
  megusta: 'M16.7 3.5c-1.8 0-3.5.9-4.7 2.4C10.8 4.4 9.1 3.5 7.3 3.5 4 3.5 1.75 6 1.75 9.2c0 5.5 7.7 10.4 10.25 11.8 2.55-1.4 10.25-6.3 10.25-11.8C22.25 6 20 3.5 16.7 3.5zm-4.7 15.2C9.3 17.1 3.75 13.2 3.75 9.2 3.75 7.1 5.2 5.5 7.3 5.5c1.5 0 2.9 1 3.6 2.4h2.2c.7-1.4 2.1-2.4 3.6-2.4 2.1 0 3.55 1.6 3.55 3.7 0 4-5.55 7.9-8.25 9.5z',
} as const
