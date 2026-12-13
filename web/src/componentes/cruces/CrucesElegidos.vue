<script setup lang="ts">
import { valorarCruce } from '../../mundo/cruces'
import { useMundo } from '../../vue/mundo'
import Cruce from './Cruce.vue'

/** Los cruces que ya están puestos y los botones para completarlos, vaciarlos o confirmarlos. */
const props = defineProps<{ parejas: [string, string][]; empezado: boolean; listo: boolean }>()
defineEmits<{ deshacer: [i: number]; sortear: []; vaciar: []; confirmar: [] }>()

/** Cuánto interesa cada cruce: a más interés, más público en la jornada. */
const cruces = useMundo((c) => props.parejas.map(([a, b]) => {
  const x = valorarCruce(c, a, b)
  return { a, b, interes: x.total, porque: x.razones.slice(0, 4).map((r) => r.txt).join('. ') }
}))
</script>

<template>
  <div v-if="cruces.length" class="matches-grid" style="margin-top:12px;">
    <Cruce v-for="(c, i) in cruces" :key="`${c.a}|${c.b}`" :a="c.a" :b="c.b"><span :title="c.porque">Interés {{ c.interes }}</span><button class="btn small ghost" @click="$emit('deshacer', i)">Deshacer</button></Cruce>
  </div>
  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px;">
    <button class="btn small" @click="$emit('sortear')">{{ empezado ? 'Completar el resto al azar' : 'Sortear todos' }}</button>
    <button v-if="empezado" class="btn small danger" @click="$emit('vaciar')">Vaciar</button>
    <span class="top-spacer"></span>
    <button class="btn small primary" :disabled="!listo" @click="$emit('confirmar')">Confirmar cruces</button>
  </div>
</template>
