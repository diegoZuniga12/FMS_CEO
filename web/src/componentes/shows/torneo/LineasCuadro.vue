<script setup lang="ts">
import { usarIconos } from '../../../iconos/trozos'
import { ALTO, anchoCuadro, lineas, rotulos } from './cuadro'

const props = defineProps<{ ocho: boolean }>()

const ancho = anchoCuadro(props.ocho)
const dibujo = lineas(props.ocho)
// dentro de un SVG no cabe un icono: en PC queda solo el texto
const textos = rotulos(props.ocho, usarIconos() ? 'Campeón' : '🏆 Campeón')
</script>

<template>
  <svg class="sh-lines" :width="ancho" :height="ALTO" :viewBox="`0 0 ${ancho} ${ALTO}`" aria-hidden="true"><path :d="dibujo" /><text v-for="(r, i) in textos" :key="i" :x="r.x" :y="r.y" text-anchor="middle" :class="r.oro ? 'gold' : undefined">{{ r.texto }}</text></svg>
</template>
