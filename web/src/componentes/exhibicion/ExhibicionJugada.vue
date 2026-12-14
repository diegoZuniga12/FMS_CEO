<script setup lang="ts">
import { fname } from '../../juego/nucleo/estado.js'
import { fmtViews, fpt, ptbOf } from '../../juego/simulacion/batallas-fms.js'
import { temporada, useJuego } from '../../vue/juego'
import LineaExhibicion from './LineaExhibicion.vue'

/** Cómo acabó la exhibición de una jornada, si la hubo. */
const props = defineProps<{ clave: string; j: number }>()

const v = useJuego(() => {
  const m = temporada().leagues[props.clave]!.exhib?.[props.j]?.m
  if (!m?.result || !m.b) return null
  const [a, b] = ptbOf(m) as [number, number]
  const visitas = m.views ? ` · ▶ ${fmtViews(m.views)}` : ''
  return { a: m.a, b: m.b, texto: `Gana ${fname(m.result.winner)}${m.result.tiebreak ? ' en réplica' : ''} · PTB ${fpt(a)}–${fpt(b)}${visitas}` }
})
</script>

<template>
  <LineaExhibicion v-if="v" titulo="Exhibición" v-bind="v" />
</template>
