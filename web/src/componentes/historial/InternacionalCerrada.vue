<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import type { Batalla } from '../../tipos'
import { temporadaNum, useJuego } from '../../vue/juego'
import LogoCabecera from '../comunes/LogoCabecera.vue'
import { Texto } from '../comunes/Texto'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import BatallaJornada from '../cruces/BatallaJornada.vue'

const props = defineProps<{ num: number }>()

const v = useJuego(() => {
  const { intl, year } = temporadaNum(props.num)
  const { rounds, third } = intl.bracket!
  return {
    intl, year,
    nota: `${intl.sede ? `📍 ${intl.sede}. ` : ''}${intl.note ?? ''}`,
    batallas: [...rounds.flat(), third].filter(Boolean) as Batalla[],
  }
})
</script>

<template>
  <div class="detail-head" style="margin-top:6px"><LogoCabecera :clave="INTL.key" /><h2 style="margin:0">{{ INTL.name }} {{ v.year }}</h2></div>
  <div class="banner"><span><Texto :t="v.nota" /></span></div>
  <CuadroConPodio :de="v.intl" />
  <div class="section-title"><h2>Batallas</h2></div>
  <div class="matches-grid"><BatallaJornada v-for="(m, i) in v.batallas" :key="i" :batalla="m" cerrada /></div>
</template>
