import { ICONOS, type Icono } from './mapa'

/** Un texto con emojis, ya partido: texto normal, icono o bandera de un país. */
export type Trozo = string | { icono: Icono } | { pais: string; conImagen: boolean }

const PAISES_CON_BANDERA = new Set('AR BO BR CL CO CR CU DO EC ES FR GT HN IT MX NI PA PE PR PT PY SV US UY VE'.split(' '))
// una bandera son dos letras regionales; el resto, cualquier emoji con sus modificadores
export const EMOJI = /[\u{1F1E6}-\u{1F1FF}]{2}|🆚|\p{Extended_Pictographic}(?:️|\p{Emoji_Modifier})*(?:‍\p{Extended_Pictographic}️?)*/gu
// signos tipográficos, no emojis: se dejan como texto
export const SON_TEXTO = new Set(['©', '®', '™', '★', '☽'])

function cambiar(emoji: string): Trozo | null {
  if (SON_TEXTO.has(emoji)) return null
  if (/^[\u{1F1E6}-\u{1F1FF}]/u.test(emoji)) {
    const pais = [...emoji].map((c) => String.fromCharCode(c.codePointAt(0)! - 0x1f1e6 + 65)).join('')
    return { pais, conImagen: PAISES_CON_BANDERA.has(pais) }
  }
  if (emoji === '🆚') return 'vs'
  const icono = ICONOS[emoji.replace(/️|\p{Emoji_Modifier}/gu, '')] ?? ICONOS[[...emoji][0]!]
  if (!icono && import.meta.env.DEV) console.warn('Emoji sin icono:', emoji)
  return icono ? { icono } : null
}

/** Devuelve null si no hay nada que cambiar. */
export function trocear(texto: string): Trozo[] | null {
  const trozos: Trozo[] = []
  let fin = 0
  for (const m of texto.matchAll(EMOJI)) {
    const nuevo = cambiar(m[0])
    if (!nuevo) continue
    if (m.index > fin) trozos.push(texto.slice(fin, m.index))
    trozos.push(nuevo)
    fin = m.index + m[0].length
  }
  if (!fin) return null
  if (fin < texto.length) trozos.push(texto.slice(fin))
  return trozos
}

export function trazos([def]: Icono): { caja: string; trazos: string[] } {
  const [ancho, alto, , , trazo] = def.icon
  return { caja: `0 0 ${ancho} ${alto}`, trazos: Array.isArray(trazo) ? trazo : [trazo] }
}

export const claseIcono = ([, tono]: Icono): string => (tono ? `ico ico-${tono}` : 'ico')
export const rutaBandera = (pais: string): string => `img/extra/emo-${pais.toLowerCase()}.png`

/** Solo en PC (con ratón): en el móvil se quedan los emojis. */
export const usarIconos = (): boolean => matchMedia('(hover: hover) and (pointer: fine)').matches
