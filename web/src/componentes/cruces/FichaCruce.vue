<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'

/** Freestyler sin rival: se toca a uno y luego a otro para enfrentarlos. */
const props = defineProps<{ id: string; dato: string; elegido: boolean; repetido: boolean; noCuadra: boolean; mejor?: boolean }>()
defineEmits<{ tocar: [] }>()

const v = useJuego(() => ({ quien: freestyler(props.id) }))
</script>

<template>
  <button type="button" :class="['cruce-ficha', { elegido, repetido, mejor, 'no-cuadra': noCuadra }]" :aria-pressed="elegido" :aria-disabled="repetido || undefined" @click="$emit('tocar')"><Retrato class="match-foto" :de="v.quien" etiqueta="span" /><span class="match-quien"><strong>{{ v.quien.name }}</strong><small>{{ repetido ? 'Ya se enfrentaron' : noCuadra ? 'No cuadra' : dato }}</small></span></button>
</template>
