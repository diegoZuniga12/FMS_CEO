import { toast } from '../../pantallas/nucleo/interfaz.js'

/** Safari todavía usa los nombres antiguos. */
interface DocumentoWebkit extends Document {
  webkitFullscreenElement?: Element | null
  webkitFullscreenEnabled?: boolean
  webkitExitFullscreen?: () => Promise<void>
}
interface ElementoWebkit extends HTMLElement { webkitRequestFullscreen?: () => Promise<void> }

const doc = document as DocumentoWebkit
const raiz = document.documentElement as ElementoWebkit

export const CAMBIO_PANTALLA = ['fullscreenchange', 'webkitfullscreenchange']

export const enPantallaCompleta = (): boolean => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement)

/** Solo en PC. */
export function hayPantallaCompleta(): boolean {
  const tactil = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches
  return !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) && !tactil
}

export async function toggleFullscreen(): Promise<void> {
  try {
    if (enPantallaCompleta()) await (doc.exitFullscreen ?? doc.webkitExitFullscreen!).call(doc)
    else await (raiz.requestFullscreen ?? raiz.webkitRequestFullscreen!).call(raiz)
  } catch {
    toast('No se pudo activar la pantalla completa.')
  }
}

export function escucharF11(): void {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'F11' || !hayPantallaCompleta()) return
    e.preventDefault()
    void toggleFullscreen()
  })
}
