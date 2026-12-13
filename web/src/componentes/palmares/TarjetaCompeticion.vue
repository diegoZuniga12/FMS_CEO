<script setup lang="ts">
import { compChampions } from '../../juego/simulacion/titulos.js'
import type { Competicion } from '../../tipos'
import { freestyler, useJuego } from '../../vue/juego'
import LogoCompeticion from '../comunes/LogoCompeticion.vue'
import { Texto } from '../comunes/Texto'
import { showPalmares } from './ranking'

const props = defineProps<{ de: Competicion }>()

const v = useJuego(() => {
  const campeones = compChampions(props.de) as { id: string; year: number }[]
  const ultimo = campeones.at(-1)
  return {
    ultimo: ultimo && { nombre: freestyler(ultimo.id).name, anio: ultimo.year },
    ediciones: campeones.length ? ` · ${campeones.length}` : '',
  }
})
</script>

<template>
  <div :class="['pal-card', { rb: de.kind === 'rb' || de.kind === 'rbi', big: de.kind === 'intl' || de.kind === 'rbi' }]" @click="showPalmares(de.key)">
    <div class="pal-logo"><LogoCompeticion :de="de" :tam="72" /></div>
    <div class="pal-name">{{ de.name }}</div>
    <div class="pal-last"><template v-if="v.ultimo"><Texto :t="`🏆 ${v.ultimo.nombre} `" /><small>{{ v.ultimo.anio }}</small></template><small v-else>Aún sin campeón</small></div>
    <button class="btn small pal-btn">Ver palmarés{{ v.ediciones }}</button>
  </div>
</template>
