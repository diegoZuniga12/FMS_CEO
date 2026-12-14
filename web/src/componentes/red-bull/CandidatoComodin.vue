<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'

/** Lo de dentro de la tarjeta de un candidato: foto, nombre, país y marca. */
const props = defineProps<{ id: string; detalle: string; marcado: boolean }>()

const v = useJuego(() => ({ quien: freestyler(props.id) }))
</script>

<template>
  <Retrato class="vote-photo trama" :de="v.quien" />
  <div class="vote-name">{{ v.quien.name }}</div>
  <div class="vote-country">{{ v.quien.country }}{{ detalle }}</div>
  <span v-if="marcado" class="vote-check"><Texto t="✓" /></span>
</template>
