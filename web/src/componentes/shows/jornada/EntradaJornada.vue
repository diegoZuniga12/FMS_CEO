<script setup lang="ts">
import { onMounted } from 'vue'
import { useEspera } from '../../../vue/espera'
import Retrato from '../../comunes/Retrato.vue'
import { ritmo } from '../espectaculo'
import type { Cartel } from './datos'
import Escenario from './Escenario.vue'

/** Abre la jornada: las caras de todos los que compiten y el número de la jornada encima. */
const props = defineProps<{ j: number; carteles: Cartel[] }>()
const emit = defineEmits<{ fin: [] }>()

const caras = props.carteles.flatMap(({ a, b }) => [a, b])

const { esperar } = useEspera()

onMounted(async () => {
  await esperar(3200 * ritmo())
  emit('fin')
})
</script>

<template>
  <Escenario>
    <div class="ej">
      <div class="ej-caras" aria-hidden="true">
        <div v-for="(quien, i) in caras" :key="i" class="ej-cara" :style="`--i:${i}`"><Retrato v-if="quien" class="trama" :de="quien" /><div v-else class="trama nadie">?</div></div>
      </div>
      <div class="ej-txt"><span>Empieza la</span><strong>Jornada {{ j + 1 }}</strong></div>
    </div>
  </Escenario>
</template>
