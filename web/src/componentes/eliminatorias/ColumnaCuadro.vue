<script setup lang="ts">
import DueloCuadro from './DueloCuadro.vue'
import type { Columna } from './reparto'

/** Una ronda de una de las dos mitades del cuadro. */
defineProps<{ de: Columna }>()
</script>

<template>
  <div :class="['ko-col', de.lado, { semis: de.semis }]">
    <h3>{{ de.nombre }}</h3>
    <div v-for="(m, i) in de.cruces" :key="i" class="ko-celda"><DueloCuadro :de="m" /></div>
  </div>
</template>
