<script setup lang="ts">
import { hypeColor } from '../../juego/nucleo/formato.js'

defineProps<{ hype: number }>()
</script>

<template>
  <div class="hype-row">Hype <div class="hype"><i :style="`width:${Math.min(100, Math.max(0, hype))}%;background:${hypeColor(hype)}`"></i></div><b>{{ Math.round(hype) }}</b></div>
</template>
