<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import { showFreestyler } from '../freestylers/ficha'
import Retrato from './Retrato.vue'

/** Los protagonistas de un cartel, foto contra foto. Con uno solo, es su retrato. */
export interface Protagonista { id: string; dato: string }
const props = defineProps<{ lados: Protagonista[] }>()

const v = useJuego(() => props.lados.map((x) => ({ ...x, quien: freestyler(x.id) })).filter((x) => x.quien))
</script>

<template>
  <div :class="['cara', { sola: v.length === 1 }]">
    <button v-for="(x, i) in v" :key="x.id" type="button" :class="['cara-lado', i ? 'der' : 'izq']" :title="`Ver la ficha de ${x.quien.name}`" @click.stop="showFreestyler(x.id)">
      <Retrato class="cara-foto" :de="x.quien" etiqueta="span" />
      <span class="cara-txt"><strong>{{ x.quien.name }}</strong><small>{{ x.dato }}</small></span>
    </button>
    <div v-if="v.length > 1" class="cara-medio"><slot>contra</slot></div>
  </div>
</template>
