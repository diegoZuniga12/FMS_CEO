<script setup lang="ts">
import { computed } from 'vue'
import { freestyler } from '../../../vue/juego'
import Retrato from '../../comunes/Retrato.vue'
import { posicion } from './cuadro'
import type { Ficha } from './fichas'

const props = defineProps<{ de: Ficha; ocho: boolean; sede: string | null }>()
defineEmits<{ asentada: [] }>()

const quien = freestyler(props.de.id)

const estilo = computed(() => {
  const { x, y } = posicion(props.de.hueco, props.ocho)
  const { aparece, mueve } = props.de
  return {
    left: `${x}px`,
    top: `${y}px`,
    animationDuration: aparece ? `${aparece}ms` : undefined,
    transitionDuration: mueve ? `${mueve}ms` : undefined,
  }
})
</script>

<template>
  <div :class="['sh-chip', de.clases]" :data-hueco="de.hueco" :style="estilo" @animationend="de.aparece && $emit('asentada')"><Retrato v-if="quien" etiqueta="span" class="sh-foto" :de="quien" /><span class="sh-name">{{ quien?.name ?? '—' }}</span><span v-if="sede && quien?.country === sede" class="sh-local" title="Local">LOC</span><span v-if="de.replica" class="sh-rep">réplica</span></div>
</template>
