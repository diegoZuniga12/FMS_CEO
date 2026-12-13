<script setup lang="ts">
import { fmtViews } from '../../juego/simulacion/batallas-fms.js'
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { logoFms, nombreFms, type VisitasFreestyler } from './visitas'

const props = defineProps<{ puesto: number; de: VisitasFreestyler }>()

const v = useJuego(() => {
  const { id, n, views, keys } = props.de
  return {
    quien: freestyler(id),
    batallas: `${n} batalla${n === 1 ? '' : 's'}`,
    visitas: fmtViews(views),
    logos: keys.flatMap((clave) => { const logo = logoFms(clave); return logo ? [{ clave, logo, nombre: nombreFms(clave) }] : [] }),
  }
})
</script>

<template>
  <div class="tb-row">
    <span class="tb-pos">{{ puesto }}</span><Retrato etiqueta="span" class="tb-face w" :de="v.quien" />
    <div class="tb-info"><div class="tb-names"><span class="w">{{ v.quien.name }}</span></div><div class="tb-meta">{{ v.batallas }}</div></div>
    <div class="tb-logos"><img v-for="l in v.logos" :key="l.clave" :src="l.logo" :alt="l.nombre" :title="l.nombre"></div>
    <div class="tb-views">{{ v.visitas }}<small>visitas</small></div>
  </div>
</template>
