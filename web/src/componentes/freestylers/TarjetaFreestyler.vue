<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { showFreestyler } from './ficha'

/** Tarjeta que abre la ficha. Junto al país (slot normal) y a los números (slot `numeros`) cabe algo más. */
const props = defineProps<{ id: string }>()

const v = useJuego(() => {
  const quien = freestyler(props.id)
  const { name, country, nivel, fama, hype } = quien
  return { quien, name, country, nivel, fama, hype: hype != null ? Math.round(hype) : '—' }
})
</script>

<template>
  <button type="button" class="cand fl-card" @click="showFreestyler(id)">
    <span class="cand-arriba">
      <Retrato class="cand-foto" :de="v.quien" etiqueta="span" />
      <span class="cand-nombre"><strong>{{ v.name }}</strong><span>{{ v.country }}<slot></slot></span></span>
    </span>
    <span class="cand-cifras"><span><small>Nivel</small><b>{{ v.nivel }}</b></span><span><small>Fama</small><b>{{ v.fama }}</b></span><span><small>Hype</small><b>{{ v.hype }}</b></span></span>
    <span v-if="$slots.numeros" class="cand-precio"><slot name="numeros"></slot></span>
  </button>
</template>
