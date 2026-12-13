<script setup lang="ts">
import { DOW } from '../../juego/datos/constantes.js'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import { mesDe } from './calendario'
import { pulsarDia } from './pulsar-dia'

const props = defineProps<{ mes: number }>()

const v = useJuego(() => mesDe(temporada(), props.mes))
</script>

<template>
  <div class="cal-grid">
    <div v-for="d in DOW" :key="d" class="cal-dow">{{ d }}</div>
    <div v-for="i in v.huecos" :key="`hueco${i}`" class="cal-cell out"></div>
    <button v-for="d in v.dias" :key="d.dia" :class="['cal-cell', d.clases]" :aria-label="d.leer" @click="pulsarDia(d.dia)">
      <span class="cal-dnum">{{ d.numero }}</span>
      <span v-if="d.reservado" class="cal-na">No disponible</span>
      <div v-for="(p, i) in d.pastillas" :key="i" :class="['cal-ev', p.clase]" :style="p.estilo"><img v-if="p.logo" class="cal-logo" :src="p.logo" alt="">{{ p.titulo }}<small><Texto :t="p.detalle" /></small></div>
      <div v-if="d.votacion" class="cal-vote"><Texto t="🗳️ Votación RB" /></div>
    </button>
  </div>
</template>
