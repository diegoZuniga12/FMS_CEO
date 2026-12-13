<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'

/** Freestyler que se toca para enfrentarlo a otro. */
const props = defineProps<{ id: string; dato: string; elegido: boolean; repetido: boolean; noCuadra: boolean }>()
defineEmits<{ tocar: [] }>()

const v = useJuego(() => ({ quien: freestyler(props.id) }))
</script>

<template>
  <button :class="['pair-chip', { sel: elegido, blocked: repetido, nofit: noCuadra }]" @click="$emit('tocar')"><Avatar :de="v.quien" :tam="22" /><span>{{ v.quien.name }}</span><small>{{ dato }}</small></button>
</template>
