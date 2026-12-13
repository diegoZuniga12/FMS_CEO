<script setup lang="ts">
import { ascRanking } from '../../juego/competiciones/ascenso.js'
import { flagOf } from '../../juego/redes/textos.js'
import { freestyler, temporada } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'
import MarcaRq from './MarcaRq.vue'

/** Puntos de ascenso de los que quieren entrar en una liga. */
const { clave } = defineProps<{ clave: string }>()

const MOSTRADOS = 30

const puestos = (ascRanking(temporada(), clave) as { id: string; pts: number }[])
  .slice(0, MOSTRADOS)
  .map(({ id, pts }) => ({ id, quien: freestyler(id), puntos: pts.toLocaleString('es-ES') }))
</script>

<template>
  <div v-if="puestos.length" class="pal-rank">
    <div v-for="(p, i) in puestos" :key="p.id" :class="['pal-row', { top: i === 0 }]">
      <span class="pal-pos">{{ i + 1 }}</span><Avatar :de="p.quien" :tam="30" />
      <span class="pal-who"><b>{{ p.quien.name }}<MarcaRq :id="p.id" /></b><small><Texto :t="flagOf(p.quien.country)" imagenes /> {{ p.quien.country }} · nivel {{ p.quien.nivel }}</small></span>
      <span class="pal-n"><b>{{ p.puntos }}</b> pts</span>
    </div>
  </div>
  <p v-else class="step-note">Todavía nadie ha sumado puntos. Se suman en las competiciones under y en Red Bull.</p>
</template>
