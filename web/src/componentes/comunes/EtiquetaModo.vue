<script setup lang="ts">
import { computed } from 'vue'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { GAME_MODES } from '../../juego/nucleo/partida.js'

const props = defineProps<{ modo: string }>()
const def = computed(() => GAME_MODES.find((m) => m.k === props.modo))
const imagen = computed(() => def.value && (EXTRA_IMG as Record<string, string>)[def.value.img])
</script>

<template>
  <span v-if="def" :class="['mode-tag', `m-${modo}`]"><img v-if="imagen" :src="imagen" alt="">{{ def.name }}</span>
</template>
