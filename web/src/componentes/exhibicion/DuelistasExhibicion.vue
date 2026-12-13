<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'

const props = defineProps<{ a: string; b: string }>()

const v = useJuego(() => ({ a: freestyler(props.a), b: freestyler(props.b) }))
</script>

<template>
  <div class="ex-row"><Avatar v-if="v.a" :de="v.a" :tam="22" /> {{ v.a?.name ?? '—' }} <span class="vs">vs</span> {{ v.b?.name ?? '—' }} <Avatar v-if="v.b" :de="v.b" :tam="22" /></div>
</template>
