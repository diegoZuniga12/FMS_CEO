<script setup lang="ts">
import { Texto } from '../comunes/Texto'

/** Speakers, DJ o jurado: cuántos hay elegidos y sus caras. */
defineProps<{ icono: string; titulo: string; total: number; listo: boolean; elegidos: { nombre: string; foto: string | null }[] }>()
defineEmits<{ cambiar: [] }>()
</script>

<template>
  <button :class="['ist-btn', { ok: listo }]" @click="$emit('cambiar')">
    <span class="ist-ic"><Texto :t="icono" /></span>
    <span class="ist-t">{{ titulo }}<small>{{ elegidos.length }}/{{ total }} <Texto v-if="listo" t="✓" /></small></span>
    <span class="ist-faces">
      <template v-for="e in elegidos" :key="e.nombre"><img v-if="e.foto" :src="e.foto" alt="" :title="e.nombre"><i v-else :title="e.nombre">{{ e.nombre[0] }}</i></template>
      <small v-if="!elegidos.length">Sin elegir</small>
    </span>
    <span class="ist-go">Cambiar ›</span>
  </button>
</template>
