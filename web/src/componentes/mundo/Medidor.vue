<script setup lang="ts">
/** Barra de 0 a 100 con su nombre y su número. Con `cambio` enseña también cuánto ha subido o bajado. */
withDefaults(defineProps<{ nombre?: string; v: number; texto?: string; cambio?: number; tono?: 'normal' | 'oro' | 'bien' | 'mal' }>(), { nombre: '', texto: undefined, cambio: undefined, tono: 'normal' })
</script>

<template>
  <div :class="['mu-med', tono]">
    <span v-if="nombre">{{ nombre }}</span>
    <i><b :style="`transform:scaleX(${Math.max(0, Math.min(100, v)) / 100})`"></b></i>
    <small v-if="cambio !== undefined" :class="cambio > 0 ? 'mu-bien' : 'mu-mal'">{{ cambio > 0 ? `+${cambio}` : cambio < 0 ? `−${-cambio}` : '' }}</small>
    <em>{{ texto ?? Math.round(v) }}</em>
  </div>
</template>
