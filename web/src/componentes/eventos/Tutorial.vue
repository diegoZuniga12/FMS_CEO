<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import ParrafoRico from '../comunes/ParrafoRico.vue'
import { Texto } from '../comunes/Texto'
import TextoRico from '../comunes/TextoRico.vue'
import type { DatosTutorial } from './tutoriales'

defineProps<{ de: DatosTutorial }>()
</script>

<template>
  <div class="tut"><div class="tut-icon"><Texto :t="de.icono" /></div><h3>{{ de.titulo }}</h3><ParrafoRico v-for="(p, i) in de.parrafos" :key="i" :de="p" /><ul v-if="de.lista" class="tut-list"><li v-for="(l, i) in de.lista" :key="i"><TextoRico :de="l" /></li></ul></div>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">{{ de.boton ?? 'Entendido' }}</button></div>
</template>
