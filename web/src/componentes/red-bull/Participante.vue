<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { showFreestyler } from '../freestylers/ficha'
import { motivoCorto } from './plazas'

/** Cartel pequeño de quien compite: foto, por qué está y sus números. Abre la ficha. */
const props = defineProps<{ id: string; motivo?: string; local?: boolean }>()

const NOMBRE_LARGO = 12

const v = useJuego(() => {
  const quien = freestyler(props.id)
  return {
    quien,
    cifras: [
      { que: 'Nivel', cuanto: quien.nivel },
      { que: 'Fama', cuanto: quien.fama },
      { que: 'Hype', cuanto: quien.hype != null ? Math.round(quien.hype) : '—' },
    ],
  }
})
</script>

<template>
  <button type="button" class="plaza" @click="showFreestyler(id)">
    <Retrato class="plaza-foto" :de="v.quien" etiqueta="span" />
    <span v-if="motivo" class="plaza-motivo" :title="motivo">{{ motivoCorto(motivo) }}</span>
    <span class="plaza-txt"><strong :class="{ largo: v.quien.name.length > NOMBRE_LARGO }" :title="v.quien.name">{{ v.quien.name }}</strong><small>{{ v.quien.country }}<template v-if="local">, local</template></small></span>
    <span class="plaza-cifras"><span v-for="c in v.cifras" :key="c.que"><small>{{ c.que }}</small><b>{{ c.cuanto }}</b></span></span>
  </button>
</template>
