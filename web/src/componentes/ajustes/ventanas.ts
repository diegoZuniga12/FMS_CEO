import { edFind, officialClashes } from '../../juego/nucleo/competidores-propios.js'
import { flushSave } from '../../juego/nucleo/guardado.js'
import { doReset } from '../../juego/nucleo/partida.js'
import { estado } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import Confirmar from '../ventanas/Confirmar.vue'
import Ajustes from './Ajustes.vue'
import AnadirCompetidor from './AnadirCompetidor.vue'
import EditarCompetidor from './EditarCompetidor.vue'
import Editor from './Editor.vue'
import FusionOficial from './FusionOficial.vue'
import GuardadoFallido from './GuardadoFallido.vue'

export function openSettings(): void {
  flushSave()
  abrirVentana(Ajustes)
}

export function confirmRestart(): void {
  abrirVentana(Confirmar, {
    titulo: 'Reiniciar partida', boton: 'Reiniciar', aceptar: doReset, cancelar: openSettings,
    antes: `Se borrará la partida del slot ${estado().ui.slot || 1}. Los competidores que hayas creado se mantienen. Si quieres conservar la partida, expórtala antes.`,
  })
}

/** Crear un competidor propio. */
export function openAddFS(): void {
  abrirVentana(AnadirCompetidor)
}

export function openEditor(): void {
  abrirVentana(Editor, {}, { clase: 'uqwide' })
}

/** Editar a uno. */
export function openEditFS(id: string): void {
  const f = edFind(id)
  if (f) abrirVentana(EditarCompetidor, { f })
}

/** Al cargar una partida: competidores tuyos que ahora vienen con el juego. */
export function offerOfficialMerge(): void {
  if (officialClashes().length) abrirVentana(FusionOficial, {}, { bloqueada: true, sinScroll: true })
}

export function saveFailModal(): void {
  abrirVentana(GuardadoFallido)
}
