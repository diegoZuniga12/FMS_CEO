<script setup lang="ts">
import { seasonChampList } from '../../juego/simulacion/estadisticas.js'
import type { Competicion } from '../../tipos'
import { freestyler, temporadaNum, useJuego } from '../../vue/juego'
import LogoCompeticion from '../comunes/LogoCompeticion.vue'
import { Texto } from '../comunes/Texto'
import { showFreestyler } from '../freestylers/ficha'

const props = defineProps<{ num: number }>()

const v = useJuego(() => {
  const s = temporadaNum(props.num)
  const campeones = seasonChampList(s) as { c: Competicion; id: string; name: string }[]
  return { titulo: `🏆 Campeones de ${s.year}`, campeones: campeones.map(({ c, id, name }) => ({ de: c, id, competicion: name, quien: freestyler(id).name })) }
})
</script>

<template>
  <template v-if="v.campeones.length">
    <div class="section-title"><h2><Texto :t="v.titulo" /></h2></div>
    <div class="sc-grid">
      <div v-for="(c, i) in v.campeones" :key="i" class="sc-item"><LogoCompeticion :de="c.de" :tam="30" /><div class="sc-txt"><small>{{ c.competicion }}</small><b @click="showFreestyler(c.id)">{{ c.quien }}</b></div></div>
    </div>
  </template>
</template>
