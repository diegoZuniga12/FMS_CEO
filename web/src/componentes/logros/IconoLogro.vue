<script setup lang="ts">
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { Texto } from '../comunes/Texto'

/** La medalla de los logros. */
defineProps<{ tam: number }>()

const conIconos = window.ICONOS_ACTIVOS
const imagen = (EXTRA_IMG as Record<string, string>).ach
</script>

<template>
  <span v-if="conIconos" class="ach-ico" :style="`font-size:${Math.round(tam * 0.82)}px`"><Texto t="🏅" /></span>
  <img v-else-if="imagen" class="ach-img" :src="imagen" alt="" :style="`width:${tam}px;height:${tam}px`">
  <template v-else>🏆</template>
</template>
