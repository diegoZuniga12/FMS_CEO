<script setup lang="ts">
import { poPickA } from '../../juego/competiciones/ascenso.js'
import { fname } from '../../juego/nucleo/estado.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'

/** Quién de tu line up juega un «Vida o muerte» que viene del ascenso. */
const props = defineProps<{ clave: string; n: 1 | 2 }>()

const PUESTO_HABITUAL = 8

const v = useJuego(() => {
  const L = temporada().leagues[props.clave]!
  const [este, otro, porDefecto] = props.n === 2 ? [L.po2, L.po, L.poDef2] : [L.po, L.po2, L.poDef]
  const puesto = L.poDefPos?.[props.n - 1] || PUESTO_HABITUAL
  return {
    antes: porDefecto ? `(${puesto}º la temporada pasada: ${fname(porDefecto)})` : null,
    candidatos: L.competitors.filter((id) => id !== L.ascUp && otro?.a !== id).map((id) => ({ ...freestyler(id), elegido: este?.a === id })),
  }
})
</script>

<template>
  <div class="field-label" style="margin-top:6px">¿Quién de tu line up juega el play off?<template v-if="v.antes">{{ ' ' }}<small class="step-note">{{ v.antes }}</small></template></div>
  <div class="po-chips"><button v-for="f in v.candidatos" :key="f.id" :class="['pair-chip', { sel: f.elegido }]" @click="poPickA(clave, f.id, n)"><Avatar :de="f" :tam="20" /><span>{{ f.name }}</span></button></div>
</template>
