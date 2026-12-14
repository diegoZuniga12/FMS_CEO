<script setup lang="ts">
import { fname } from '../../juego/nucleo/estado.js'
import { Texto } from '../comunes/Texto'

/** Una exhibición en una sola línea, debajo de las batallas de su jornada. */
defineProps<{ titulo: string; a: string; b: string; texto: string }>()
</script>

<template>
  <p class="exhib-linea"><Texto t="🎤" /> <span>{{ titulo }}</span><b>{{ fname(a) }} vs {{ fname(b) }}</b><small><Texto :t="texto" /></small></p>
</template>
