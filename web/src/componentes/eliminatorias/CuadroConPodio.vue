<script setup lang="ts">
import type { Eliminatoria } from '../../tipos'
import { freestyler, useJuego } from '../../vue/juego'
import DueloCuadro from './DueloCuadro.vue'

/** El cuadro de un torneo ya jugado y sus tres primeros. */
const props = defineProps<{ de: Eliminatoria }>()

const RONDAS = ['Octavos', 'Cuartos', 'Semifinal', 'Final']
const nombre = (id: string | null | undefined): string => (id ? freestyler(id)?.name : undefined) ?? '—'

const v = useJuego(() => {
  const { bracket, champion, runnerUp, third } = props.de
  return {
    rondas: bracket ? [...bracket.rounds] : [],
    tercero: bracket?.third,
    podio: [
      { puesto: '1º', quien: nombre(champion), texto: 'Campeón' },
      { puesto: '2º', quien: nombre(runnerUp), texto: 'Subcampeón' },
      { puesto: '3º', quien: nombre(third), texto: 'Tercer puesto' },
    ],
  }
})
</script>

<template>
  <div class="bracket-scroll"><div class="bracket">
    <div v-for="(ronda, i) in v.rondas" :key="i" class="round"><div class="rlabel">{{ RONDAS[i] }}</div><DueloCuadro v-for="(m, k) in ronda" :key="k" :de="m" /></div>
    <div v-if="v.tercero" class="round"><div class="rlabel">3er puesto</div><DueloCuadro :de="v.tercero" /></div>
  </div></div>
  <div class="podium3">
    <div v-for="(p, i) in v.podio" :key="p.puesto" :class="['podium-card', `p${i + 1}`]"><div class="medal">{{ p.puesto }}</div><div class="pname">{{ p.quien }}</div><div class="plabel">{{ p.texto }}</div></div>
  </div>
</template>
