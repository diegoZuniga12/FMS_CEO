<script lang="ts">
export interface Duelista { id: string; estado?: 'gana' | 'pierde' }
</script>
<script setup lang="ts">
import { freestyler } from '../../../vue/juego'
import Retrato from '../../comunes/Retrato.vue'

/** Quién está en juego ahora mismo, en grande: el que sale del bombo, los dos que combaten o el campeón. */
defineProps<{ lados: Duelista[] }>()
</script>

<template>
  <div v-for="(x, i) in lados" :key="`${i}-${x.id}`" :class="['duelo-lado', i ? 'der' : 'izq', x.estado]">
    <template v-for="quien in [freestyler(x.id)]" :key="x.id"><Retrato v-if="quien" class="duelo-foto trama" :de="quien" /><strong>{{ quien?.name ?? '—' }}</strong></template>
  </div>
</template>
