<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import type { Batalla } from '../../tipos'
import { temporadaNum, useJuego } from '../../vue/juego'
import Pestanas from '../comunes/Pestanas.vue'
import { Texto } from '../comunes/Texto'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import BatallaJornada from '../cruces/BatallaJornada.vue'

const PESTANAS = [{ clave: 'cuadro', titulo: 'El cuadro' }, { clave: 'batallas', titulo: 'Batallas' }]

const props = defineProps<{ num: number }>()

const v = useJuego(() => {
  const { intl, year } = temporadaNum(props.num)
  const { rounds, third } = intl.bracket!
  return {
    intl,
    nota: `${INTL.name} ${year}. ${intl.sede ? `📍 ${intl.sede}. ` : ''}${intl.note ?? ''}`,
    batallas: [...rounds.flat(), third].filter(Boolean) as Batalla[],
  }
})
</script>

<template>
  <Pestanas id="hintl" :pestanas="PESTANAS">
    <template #extra><span class="ko-nota"><Texto :t="v.nota" /></span></template>
    <template #cuadro><div style="--ko-resto:196px"><CuadroConPodio :de="v.intl" /></div></template>
    <template #batallas><div class="matches-grid batallas-torneo"><BatallaJornada v-for="(m, i) in v.batallas" :key="i" :batalla="m" cerrada /></div></template>
  </Pestanas>
</template>
