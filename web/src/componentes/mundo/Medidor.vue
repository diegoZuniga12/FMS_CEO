<script setup lang="ts">
/** Barra de 0 a 100 con su nombre y su número. */
withDefaults(defineProps<{ nombre?: string; v: number; texto?: string; tono?: 'normal' | 'oro' | 'bien' | 'mal' }>(), { nombre: '', texto: undefined, tono: 'normal' })
</script>

<template>
  <div :class="['mu-med', tono]">
    <span v-if="nombre">{{ nombre }}</span>
    <i><b :style="`transform:scaleX(${Math.max(0, Math.min(100, v)) / 100})`"></b></i>
    <em>{{ texto ?? Math.round(v) }}</em>
  </div>
</template>
