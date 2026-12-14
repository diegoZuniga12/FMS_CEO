<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useEspera } from '../../../vue/espera'
import Retrato from '../../comunes/Retrato.vue'
import { Texto } from '../../comunes/Texto'
import { ritmo } from '../espectaculo'
import type { Cartel } from './datos'
import Escenario from './Escenario.vue'

/** Las batallas de la jornada, un cartel por batalla, que van apareciendo una a una. */
const props = defineProps<{ carteles: Cartel[] }>()
const emit = defineEmits<{ fin: [] }>()

const { esperar } = useEspera()
const vistos = ref(0)

onMounted(async () => {
  for (const i of props.carteles.keys()) {
    await esperar(950 * ritmo())
    vistos.value = i + 1
  }
  await esperar(2200 * ritmo())
  emit('fin')
})
</script>

<template>
  <Escenario>
    <div class="cj">
      <header class="cj-cab"><h2>Cartel de la jornada</h2><span>De menos a más nivel</span></header>
      <ol class="cj-lista">
        <li v-for="(c, i) in carteles" :key="i" :class="['cj-uno', { in: i < vistos }]">
          <div v-for="(quien, n) in [c.a, c.b]" :key="n" class="cj-lado">
            <Retrato v-if="quien" class="cj-foto trama" :de="quien" /><div v-else class="cj-foto trama nadie">?</div>
            <strong>{{ quien?.name ?? 'Ganador del V/M' }}</strong>
          </div>
          <span class="cj-vs">VS</span>
          <footer class="cj-pie"><b>{{ i + 1 }}</b><em v-if="c.aviso">{{ c.aviso }}</em><Texto :t="`🔥 ${c.hype}`" /></footer>
        </li>
      </ol>
    </div>
  </Escenario>
</template>
