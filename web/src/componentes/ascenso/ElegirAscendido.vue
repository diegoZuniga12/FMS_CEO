<script setup lang="ts">
import { ascChoose } from '../../juego/competiciones/ascenso.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'

/** Empate en el ranking de ascenso: un botón por cada candidato. */
const props = defineProps<{ clave: string }>()

const candidatos = useJuego(() => (temporada().leagues[props.clave]?.ascTie ?? []).map(freestyler))
</script>

<template>
  <template v-for="(f, i) in candidatos" :key="f.id">{{ i ? ' ' : '' }}<button class="btn small" @click="ascChoose(clave, f.id)"><Avatar :de="f" :tam="18" /> {{ f.name }}</button></template>
</template>
