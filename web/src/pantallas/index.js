// Conecta la lógica con las pantallas y arranca el juego.
import '../juego/index.js'
import { offerOfficialMerge, saveFailModal } from '../componentes/ajustes/ventanas'
import { openDev } from '../componentes/desarrollador/ventanas'
import { gallShow, showReplace, showTutorial, showUQ, waShow } from '../componentes/eventos/ventanas'
import { achPopup } from '../componentes/logros/ventanas'
import { showBankrupt } from '../componentes/resumen/ventanas'
import { conectarPantalla } from '../juego/nucleo/puente.js'
import { closeModal, goto, liberarFondo, render, toast } from './nucleo/interfaz.js'

conectarPantalla({
  toast, render, closeModal, liberarFondo, achPopup, saveFailModal, goto, offerOfficialMerge,
  waShow, showUQ, showBankrupt, gallShow, showReplace, showTutorial,
})
Object.assign(window, { openDev })

export { arrancar } from './nucleo/arranque.js'
