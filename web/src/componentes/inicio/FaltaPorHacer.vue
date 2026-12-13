<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { Texto } from '../comunes/Texto'

defineProps<{ faltan: string[] }>()
</script>

<template>
  <h3><Texto t="⚠️ Aún no puedes empezar la temporada" /></h3>
  <p class="step-note" style="margin-bottom:8px">Te falta:</p>
  <ul class="iss-list"><li v-for="f in faltan" :key="f">{{ f }}</li></ul>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Entendido</button></div>
</template>
