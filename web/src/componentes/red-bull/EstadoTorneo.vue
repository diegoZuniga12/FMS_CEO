<script setup lang="ts">
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { temporada, useJuego } from '../../vue/juego'

/** «Jugada» o el día en que se juega. */
const props = defineProps<{ dia: number; jugado: boolean }>()

const texto = useJuego(() => {
  const s = temporada()
  if (props.jugado) return 'Jugada'
  const porJugar = s.phase === 'pre' || (s.phase === 'live' && props.dia >= s.day)
  return porJugar ? fmtDay(s.year, props.dia) : '—'
})
</script>

<template>
  <span :class="['status', jugado ? 'done' : 'pending']">{{ texto }}</span>
</template>
