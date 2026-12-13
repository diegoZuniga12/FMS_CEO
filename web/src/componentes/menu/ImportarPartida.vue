<script setup lang="ts">
import { SLOTS } from '../../juego/nucleo/guardado.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'
import TarjetaPartida from './TarjetaPartida.vue'

const actual = estado().ui.slot || 1
</script>

<template>
  <h3>Importar partida</h3>
  <p class="step-note" style="margin-bottom:10px">Elige el slot donde guardar la partida del archivo. La partida actual sigue en su slot ({{ actual }}).</p>
  <div class="slot-grid"><TarjetaPartida v-for="n in SLOTS" :key="n" :n="n" modo="import" /></div>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cancelar</button></div>
</template>
