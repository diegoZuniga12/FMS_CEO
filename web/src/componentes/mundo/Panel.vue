<script setup lang="ts">
import { computed } from 'vue'
import { marcaDe } from '../../iconos/apartados'
import { trazos } from '../../iconos/trozos'

/** Un apartado: su propia superficie, franja de título con icono y, a la derecha, botones o paginador. */
const props = defineProps<{ titulo: string; nota?: string }>()

const marca = computed(() => { const m = marcaDe(props.titulo); return { ...trazos(m.icono), tono: m.tono } })
</script>

<template>
  <section class="mu-panel">
    <header>
      <svg :class="['mu-icono', marca.tono]" :viewBox="marca.caja" aria-hidden="true"><path v-for="d in marca.trazos" :key="d" :d="d" /></svg>
      <h2>{{ titulo }}</h2><small v-if="nota">{{ nota }}</small><span class="mu-der"><slot name="lado"></slot></span>
    </header>
    <div class="mu-cuerpo"><slot></slot></div>
  </section>
</template>
