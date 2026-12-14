<script setup lang="ts">
import { computed } from 'vue'

/** Evolución de un dato con los años: una línea, el último punto marcado y la línea del cero si hay negativos. */
const props = withDefaults(defineProps<{ valores: number[]; alto?: number; nombre: string; formato?: (n: number) => string }>(), { alto: 54, formato: (n: number) => String(Math.round(n)) })
const ANCHO = 260

const v = computed(() => {
  const l = props.valores
  if (l.length < 2) return null
  const min = Math.min(...l), max = Math.max(...l), hueco = max - min || 1
  const x = (i: number): number => 4 + (i / (l.length - 1)) * (ANCHO - 8), y = (n: number): number => 5 + (1 - (max === min ? 0.5 : (n - min) / hueco)) * (props.alto - 10)
  return { puntos: l.map((n, i) => `${x(i).toFixed(1)},${y(n).toFixed(1)}`).join(' '), fin: [x(l.length - 1), y(l.at(-1)!)], cero: min < 0 && max > 0 ? y(0) : null, min: props.formato(min), max: props.formato(max), ult: props.formato(l.at(-1)!) }
})
</script>

<template>
  <figure v-if="v" class="mu-linea">
    <figcaption>{{ nombre }} <b>{{ v.ult }}</b><small>de {{ v.min }} a {{ v.max }}</small></figcaption>
    <svg :viewBox="`0 0 ${ANCHO} ${alto}`" preserveAspectRatio="none" role="img" :aria-label="`${nombre}: de ${v.min} a ${v.max}, ahora ${v.ult}`">
      <line v-if="v.cero != null" x1="0" :x2="ANCHO" :y1="v.cero" :y2="v.cero" class="cero" />
      <polyline :points="v.puntos" /><circle :cx="v.fin[0]" :cy="v.fin[1]" r="3.5" />
    </svg>
  </figure>
</template>
