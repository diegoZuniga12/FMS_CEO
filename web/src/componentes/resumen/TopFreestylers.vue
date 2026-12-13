<script setup lang="ts">
import { seasonTopFreestylers } from '../../juego/simulacion/estadisticas.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import FilaFreestyler from './FilaFreestyler.vue'
import type { VisitasFreestyler } from './visitas'

const props = defineProps<{ num: number }>()

const MOSTRADOS = 10

const top = useJuego(() => seasonTopFreestylers(temporadaNum(props.num), MOSTRADOS) as VisitasFreestyler[])
</script>

<template>
  <template v-if="top.length">
    <div class="section-title" style="margin-top:18px"><h2 style="font-size:22px">Top 10 freestylers con más visitas</h2></div>
    <div class="tb-list"><FilaFreestyler v-for="(t, i) in top" :key="t.id" :puesto="i + 1" :de="t" /></div>
  </template>
  <p v-else class="step-note">Sin datos.</p>
</template>
