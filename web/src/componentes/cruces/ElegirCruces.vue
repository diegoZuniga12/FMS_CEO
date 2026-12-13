<script setup lang="ts">
import { wsUnconfirm } from '../../juego/competiciones/world-series.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { unconfirmRound } from '../../juego/simulacion/cruces-a-mano.js'
import { isWSF } from '../../juego/simulacion/ligas.js'
import { temporada, useJuego } from '../../vue/juego'
import CrucesLiga from './CrucesLiga.vue'
import CrucesWorldSeries from './CrucesWorldSeries.vue'

/** Elegir a mano quién se enfrenta en la próxima jornada. */
const props = defineProps<{ clave: string }>()

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  return { jornada: L.played + 1, dia: fmtDay(s.year, L.dates[L.played]), elegidos: !!L.confirmed?.[L.played], formatoWs: isWSF(props.clave) as boolean }
})

const cambiar = (): void => (v.value.formatoWs ? wsUnconfirm(props.clave) : unconfirmRound(props.clave))
</script>

<template>
  <div v-if="v.elegidos" class="banner" style="margin-top:14px;">Cruces de la J{{ v.jornada }} ({{ v.dia }}) elegidos.&nbsp;<button class="btn small" @click="cambiar">Cambiar</button></div>
  <CrucesWorldSeries v-else-if="v.formatoWs" :clave="clave" :jornada="v.jornada" :dia="v.dia" />
  <CrucesLiga v-else :clave="clave" :jornada="v.jornada" :dia="v.dia" />
</template>
