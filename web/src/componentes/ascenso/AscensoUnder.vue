<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { temporada } from '../../vue/juego'
import PodioTorneo from './PodioTorneo.vue'

/** Cómo quedó la FMS Under de una liga, o cuándo se juega. */
const { clave } = defineProps<{ clave: string }>()

const s = temporada()
const { fu, fuDate } = s.leagues[clave]!
const cuando = fuDate != null ? `el ${fmtDay(s.year, fuDate)}` : 'después de la última jornada (pon su fecha en el calendario)'
</script>

<template>
  <PodioTorneo v-if="fu?.played" titulo="Campeón (asciende)" :campeon="fu.champion" :subcampeon="fu.runnerUp" :participantes="fu.participants" />
  <p v-else class="step-note">La FMS Under {{ ldef(clave)!.short }} se juega {{ cuando }}.</p>
</template>
