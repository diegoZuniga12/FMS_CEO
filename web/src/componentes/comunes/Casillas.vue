<script setup lang="ts">
/** Casillas como las de la hoja del jurado: llenas las hechas y, con borde, la que toca ahora. */
withDefaults(defineProps<{ hechas: number; total: number; que: string; sigue?: boolean }>(), { sigue: true })
</script>

<template>
  <span class="casillas" role="img" :aria-label="`${hechas} de ${total} ${que}`" :title="`${hechas} de ${total} ${que}`"><i v-for="n in total" :key="n" :class="{ si: n <= hechas, toca: sigue && n === hechas + 1 }"></i></span>
</template>
