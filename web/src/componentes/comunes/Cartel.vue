<script setup lang="ts">
import { computed } from 'vue'
import { colorDe } from './color-liga'
import CaraACara, { type Protagonista } from './CaraACara.vue'

/** Cartel de una competición, con su color: los protagonistas a los lados y el texto que se le ponga. */
const props = defineProps<{ clave: string; lados: Protagonista[] }>()
const color = computed(() => colorDe(props.clave))
</script>

<template>
  <section :class="['cartel', `de-${Math.min(2, lados.length)}`]" :style="color">
    <CaraACara :lados="lados" />
    <div class="cartel-txt"><slot></slot></div>
  </section>
</template>
