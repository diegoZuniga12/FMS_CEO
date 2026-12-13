import { h, type FunctionalComponent, type VNodeChild } from 'vue'
import { claseIcono, rutaBandera, trazos, trocear, type Trozo } from '../../iconos/trozos'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'

const IMAGENES_MOVIL: Record<string, string> = { '🆚': 'emo_vs', '🏆': 'emo_trophy', '🔥': 'emo_fire', '❤️': 'emo_heart', '❤': 'emo_heart' }
const EMOJI_MOVIL = /[\u{1F1E6}-\u{1F1FF}]{2}|🆚|🏆|🔥|❤️|❤/gu

function pintar(trozo: Trozo): VNodeChild {
  if (typeof trozo === 'string') return trozo
  if ('icono' in trozo) {
    const { caja, trazos: lineas } = trazos(trozo.icono)
    return h('svg', { viewBox: caja, class: claseIcono(trozo.icono), 'aria-hidden': 'true' }, lineas.map((d) => h('path', { d })))
  }
  return trozo.conImagen
    ? h('img', { class: 'emo', src: rutaBandera(trozo.pais), alt: trozo.pais })
    : h('span', { class: 'emo-code' }, trozo.pais)
}

// banderas y algunos emojis se ven distintos en cada móvil: ahí se usan imágenes
function conImagenes(texto: string): VNodeChild[] {
  const imagenes = EXTRA_IMG as Record<string, string>
  const partes: VNodeChild[] = []
  let fin = 0
  for (const m of texto.matchAll(EMOJI_MOVIL)) {
    const bandera = /^[\u{1F1E6}-\u{1F1FF}]/u.test(m[0])
    const pais = bandera ? [...m[0]].map((c) => String.fromCharCode(c.codePointAt(0)! - 0x1f1e6 + 65)).join('') : ''
    const src = imagenes[bandera ? `emo_${pais}` : IMAGENES_MOVIL[m[0]]!]
    partes.push(texto.slice(fin, m.index), src ? h('img', { class: 'emo', src, alt: pais }) : bandera ? h('span', { class: 'emo-code' }, pais) : m[0])
    fin = m.index + m[0].length
  }
  return [...partes, texto.slice(fin)]
}

/**
 * Texto que puede llevar emojis. En PC los cambia por iconos; en el móvil los deja
 * (con `imagenes`, usa las imágenes del juego para banderas y corazones).
 * Dentro de los componentes ningún emoji debe escribirse fuera de aquí.
 */
export const Texto: FunctionalComponent<{ t: string; imagenes?: boolean }> = ({ t, imagenes }) => {
  if (window.ICONOS_ACTIVOS) return trocear(t)?.map(pintar) ?? t
  return imagenes ? conImagenes(t) : t
}
Texto.props = { t: { type: String, required: true }, imagenes: Boolean }
