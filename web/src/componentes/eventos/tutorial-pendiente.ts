import { estado } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import { espectaculo } from '../shows/espectaculo'
import TutorialUnder from './TutorialUnder.vue'

const ESPERA = 250
const ENCIMA = ['modalRoot', 'rbShow', 'celeb']

const hayAlgoAbierto = (): boolean => !!espectaculo() || ENCIMA.some((id) => document.getElementById(id)?.innerHTML)

/** Si hay un tutorial esperando, lo enseña en cuanto no tape otra cosa. Se mira en cada render(). */
export function tutTick(): void {
  if (!estado().ui.tutQ) return
  setTimeout(() => {
    const { ui, company, seasons } = estado()
    const pendiente = ui.tutQ as { key: string; ids: string[] } | null
    if (!pendiente || hayAlgoAbierto()) return
    ui.tutQ = null
    if (company && seasons.length) abrirVentana(TutorialUnder, { clave: pendiente.key, ids: pendiente.ids })
  }, ESPERA)
}
