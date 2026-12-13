<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'

/** Número que sube poco a poco hasta su valor. */
const props = defineProps<{ hasta: number; ms: number; formato: (n: number) => string }>()

const valor = ref(0)
let cuadro = 0

function animar(): void {
  cancelAnimationFrame(cuadro)
  const desde = valor.value
  const { hasta, ms } = props
  const inicio = performance.now()
  const paso = (ahora: number): void => {
    const parte = Math.min(1, Math.max(0, (ahora - inicio) / ms))
    valor.value = desde + (hasta - desde) * (1 - (1 - parte) ** 3) // frena al llegar
    if (parte < 1) cuadro = requestAnimationFrame(paso)
  }
  cuadro = requestAnimationFrame(paso)
}

onMounted(() => { if (props.hasta) animar() })
watch(() => props.hasta, animar)
onUnmounted(() => cancelAnimationFrame(cuadro))
</script>

<template>{{ formato(valor) }}</template>
