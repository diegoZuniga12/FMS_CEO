<script setup lang="ts">
import { ESTELAR, nombreInteres } from '../../mundo/cruces'
import { useMundo } from '../../vue/mundo'
import { Texto } from '../comunes/Texto'
import Cruce from './Cruce.vue'
import { explicarInteres, interesEn } from './interes'

/** Los cruces que ya están puestos, cada uno con su interés y el botón para deshacerlo. */
const props = defineProps<{ clave: string; parejas: [string, string][]; corto?: boolean }>()
defineEmits<{ deshacer: [i: number] }>()

const cruces = useMundo((c) => props.parejas.map(([a, b]) => {
  const { total } = interesEn(c, props.clave, a, b)
  return { a, b, total, nombre: nombreInteres(total) }
}))
</script>

<template>
  <Cruce v-for="(c, i) in cruces" :key="`${c.a}|${c.b}`" :a="c.a" :b="c.b"><button type="button" :class="['cruce-interes', { alto: c.total >= ESTELAR }]" :title="`Interés ${c.total}, ${c.nombre.toLowerCase()}. Ver de dónde sale`" @click="explicarInteres(clave, c.a, c.b)"><b>{{ c.total }}</b><template v-if="!corto"> {{ c.nombre }}</template></button><button type="button" class="cruce-quitar" :aria-label="corto ? 'Deshacer' : undefined" :title="corto ? 'Deshacer' : undefined" @click="$emit('deshacer', i)"><Texto v-if="corto" t="✕" /><template v-else>Deshacer</template></button></Cruce>
</template>
