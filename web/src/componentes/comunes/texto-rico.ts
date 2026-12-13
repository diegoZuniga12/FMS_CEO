/** Trozo de una frase: texto normal, o en negrita y con color si sube o baja algo. */
export type Pieza = string | { texto: string; clase?: 'pos-v' | 'neg-v' }

export interface Parrafo { piezas: Pieza[]; clase?: string; centrado?: boolean }

export const negrita = (texto: string): Pieza => ({ texto })
export const sube = (texto: string): Pieza => ({ texto, clase: 'pos-v' })
export const baja = (texto: string): Pieza => ({ texto, clase: 'neg-v' })

export const parrafo = (...piezas: Pieza[]): Parrafo => ({ piezas })
export const centrado = (...piezas: Pieza[]): Parrafo => ({ piezas, centrado: true })
export const nota = (...piezas: Pieza[]): Parrafo => ({ piezas, clase: 'step-note' })
/** Las noticias se guardan en la partida como texto con trozos entre <b> y </b>. */
export const desdeNoticia = (texto: string): Pieza[] => texto.split(/<\/?b>/).map((t, i) => (i % 2 ? negrita(t) : t))

/** Párrafo entero en negrita y en verde o rojo: lo que cambia en la partida. */
export const efecto = (bueno: boolean, texto: string): Parrafo => ({ piezas: [negrita(texto)], clase: bueno ? 'pos-v' : 'neg-v' })
