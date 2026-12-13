<script setup lang="ts">
import { MESES } from '../../juego/datos/constantes.js'
import { monthOf } from '../../juego/nucleo/fechas.js'
import { temporada, useJuego } from '../../vue/juego'

defineProps<{ mes: number }>()
defineEmits<{ ir: [mes: number] }>()

/** El mes en el que va la temporada, si está en marcha. */
const hoy = useJuego(() => {
  const s = temporada()
  return s.phase === 'live' ? (monthOf(s.year, s.day) as number) : null
})
</script>

<template>
  <div class="cal-toolbar">
    <button class="btn small" :disabled="mes === 0" aria-label="Mes anterior" @click="$emit('ir', mes - 1)">‹</button>
    <div class="cal-month-title">{{ MESES[mes] }}</div>
    <button class="btn small" :disabled="mes === 11" aria-label="Mes siguiente" @click="$emit('ir', mes + 1)">›</button>
    <button v-if="hoy != null" class="btn small ghost" @click="$emit('ir', hoy)">Hoy</button>
  </div>
</template>
