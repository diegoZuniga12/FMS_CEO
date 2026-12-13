<script setup lang="ts">
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import type { Logro } from '../../tipos'
import { Texto } from '../comunes/Texto'
import IconoLogro from './IconoLogro.vue'

/** Dibujo de un logro: el del modo de juego con sus estrellas, el suyo propio o la medalla. */
const { logro } = defineProps<{ logro: Logro; tam: number }>()

const imagenes = EXTRA_IMG as Record<string, string>
const delModo = logro.mode && imagenes[`mode_${logro.mode}`]
const propia = !window.ICONOS_ACTIVOS && logro.img && imagenes[logro.img]
</script>

<template>
  <span v-if="logro.mode" class="ach-mode"><img v-if="delModo" :src="delModo" alt=""><Texto v-else :t="logro.mode === 'pandemia' ? '🦠' : '💼'" /><b>{{ '★'.repeat(logro.stars ?? 0) }}</b></span>
  <img v-else-if="propia" class="ach-img" :src="propia" alt="" style="width:80%;height:80%">
  <Texto v-else-if="logro.icon" :t="logro.icon" />
  <IconoLogro v-else :tam="tam" />
</template>
