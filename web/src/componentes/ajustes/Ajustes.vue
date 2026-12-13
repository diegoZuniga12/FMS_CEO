<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { ACHIEVEMENTS, achDone } from '../../juego/nucleo/logros.js'
import { toMenu } from '../../pantallas/menu.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { exportGame } from '../../pantallas/nucleo/partida.js'
import { estado, useJuego } from '../../vue/juego'
import FirmaFan from '../comunes/FirmaFan.vue'
import { Texto } from '../comunes/Texto'
import IconoLogro from '../logros/IconoLogro.vue'
import { openAchievements } from '../logros/ventanas'
import OpcionAjustes from './OpcionAjustes.vue'
import { CAMBIO_PANTALLA, enPantallaCompleta, hayPantallaCompleta, toggleFullscreen } from './pantalla-completa'
import { confirmRestart, openAddFS, openEditor, openSettings } from './ventanas'

const completa = ref(enPantallaCompleta())
const mirarPantalla = (): void => { completa.value = enPantallaCompleta() }
onMounted(() => CAMBIO_PANTALLA.forEach((e) => document.addEventListener(e, mirarPantalla)))
onUnmounted(() => CAMBIO_PANTALLA.forEach((e) => document.removeEventListener(e, mirarPantalla)))

function guardado(): string {
  const { saveFailed, lastSave } = estado().ui
  if (saveFailed) return '⚠️ El guardado automático está fallando: exporta ya'
  return lastSave ? `✅ Guardado automático: ${new Date(lastSave).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : ''
}

const v = useJuego(() => ({
  conPartida: !!estado().company,
  hueco: estado().ui.slot || 1,
  logros: `${achDone().length} de ${ACHIEVEMENTS.length} desbloqueados`,
  guardado: guardado(),
}))

function editar(): void {
  estado().ui.edQ = ''
  openEditor()
}
</script>

<template>
  <h3><Texto t="⚙️ Ajustes" /></h3>
  <div class="set-list">
    <OpcionAjustes icono="✏️" titulo="Modo editor" @click="editar">{{ v.conPartida ? 'Cambia nivel, fama, hype y estilo de los freestylers. A los creados por ti también el nombre y la foto' : 'Edita el nombre, la foto y el estilo de tus competidores creados. Carga una partida para editar a todos' }}</OpcionAjustes>
    <OpcionAjustes v-if="hayPantallaCompleta()" icono="🖥️" :titulo="`Pantalla completa: ${completa ? 'activada' : 'desactivada'}`" @click="toggleFullscreen">{{ completa ? 'Pulsa para salir' : 'Pulsa para activarla' }} · también con la tecla F11</OpcionAjustes>
    <OpcionAjustes titulo="Logros" @click="openAchievements(openSettings)"><template #icono><IconoLogro :tam="28" /></template>{{ v.logros }}</OpcionAjustes>
    <OpcionAjustes icono="➕" titulo="Añadir competidor" @click="openAddFS">Crea un freestyler nuevo con su nacionalidad, foto y estilo</OpcionAjustes>
    <template v-if="v.conPartida">
      <OpcionAjustes icono="💾" titulo="Exportar partida" @click="exportGame">Descarga un archivo .json con toda la partida. Puedes importarlo desde "Cargar partida" (también en otro dispositivo)<br><Texto :t="v.guardado" /></OpcionAjustes>
      <OpcionAjustes icono="🏠" titulo="Menú principal" @click="toMenu">Guarda y vuelve al inicio (slot {{ v.hueco }})</OpcionAjustes>
      <OpcionAjustes icono="🔄" titulo="Reiniciar partida" peligro @click="confirmRestart">Borra la partida del slot {{ v.hueco }} y empieza de cero</OpcionAjustes>
    </template>
  </div>
  <FirmaFan />
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
