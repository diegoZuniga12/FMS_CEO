<script setup lang="ts">
import { PAND_HYPE } from '../../juego/datos/constantes.js'
import type { ResumenTemporada } from '../../tipos'
import { temporadaNum, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'

/** Por qué bajas o no subes de estrella, cuando hay algo que explicar. */
const props = defineProps<{ num: number }>()

function explicar({ starWhy, avgHype }: ResumenTemporada): { texto: string; efecto: string } | null {
  if (!starWhy || starWhy === 'up') return null
  if (starWhy === 'bigloss') return { texto: '📉 Grandes pérdidas esta temporada: ', efecto: 'pierdes una estrella' }
  const motivo = starWhy === 'loss' ? 'cerraste con demasiadas pérdidas' : `la media de hype de tus ligas (${avgHype}) no llega a ${PAND_HYPE}`
  return { texto: `😷 Pandemia: ${motivo}, así que `, efecto: 'no subes de estrella' }
}

const aviso = useJuego(() => explicar(temporadaNum(props.num).summary!))
</script>

<template>
  <div v-if="aviso" class="banner" style="margin:0 0 10px; display:block"><Texto :t="aviso.texto" /><b>{{ aviso.efecto }}</b>.</div>
</template>
