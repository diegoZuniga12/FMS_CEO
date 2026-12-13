<script setup lang="ts">
import type { Batalla } from '../../tipos'
import { freestyler, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'

/** Un cruce del cuadro de eliminatorias. */
const props = defineProps<{ de: Batalla }>()

const lados = useJuego(() => {
  const { a, b, result } = props.de
  return [a, b].map((id) => {
    const gana = !!result && result.winner === id
    return { quien: id ? freestyler(id) : undefined, gana, replica: gana && !!result?.tiebreak }
  })
})
</script>

<template>
  <div class="bmatch">
    <div v-for="(l, i) in lados" :key="i" :class="['bslot', { winner: l.gana }]"><span style="display:flex;align-items:center;gap:7px;"><Avatar v-if="l.quien" :de="l.quien" :tam="20" />{{ l.quien?.name ?? '—' }}</span><span v-if="l.replica" class="rtag">réplica</span></div>
  </div>
</template>
