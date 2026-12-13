<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { exportGame } from '../../pantallas/nucleo/partida.js'
import { Texto } from '../comunes/Texto'

function exportar(): void {
  exportGame()
  closeModal()
}
</script>

<template>
  <h3><Texto t="⚠️ No se ha podido guardar" /></h3>
  <p>El almacenamiento del dispositivo está lleno y la partida <b>no se está guardando sola</b>.</p>
  <p class="step-note">Exporta la partida ahora para no perder nada. Para liberar espacio puedes borrar desde el menú principal los slots que no uses (o fotos de competidores que hayas subido).</p>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Ahora no</button><button class="btn primary" @click="exportar"><Texto t="💾 Exportar partida" /></button></div>
</template>
