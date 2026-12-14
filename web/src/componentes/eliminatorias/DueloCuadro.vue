<script setup lang="ts">
import type { Batalla } from '../../tipos'
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { showFreestyler } from '../freestylers/ficha'

/** Un cruce del cuadro de eliminatorias. Cada nombre abre su ficha. */
const props = defineProps<{ de: Batalla }>()

const lados = useJuego(() => {
  const { a, b, result } = props.de
  return [a, b].map((id) => {
    const gana = !!result && result.winner === id
    const estado = result ? (gana ? 'gana' : 'pierde') : ''
    return { id, quien: id ? freestyler(id) : undefined, estado, replica: gana && !!result?.tiebreak }
  })
})
</script>

<template>
  <div class="ko-duelo">
    <button v-for="(l, i) in lados" :key="i" type="button" :class="['ko-lado', l.estado]" :disabled="!l.quien" :title="l.quien?.name" @click="l.id && showFreestyler(l.id)">
      <Retrato v-if="l.quien" class="ko-foto" :de="l.quien" etiqueta="span" />
      <span class="ko-nombre"><span>{{ l.quien?.name ?? '—' }}</span><small v-if="l.replica">en réplica</small></span>
    </button>
  </div>
</template>
