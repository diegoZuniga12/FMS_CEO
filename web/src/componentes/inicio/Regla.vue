<script setup lang="ts">
/** Una regla de la temporada: su nombre, las opciones y qué significa la elegida. */
defineProps<{ titulo: string; nota?: string }>()
</script>

<template>
  <div class="regla">
    <h3>{{ titulo }}<slot name="ayuda"></slot></h3>
    <slot></slot>
    <p v-if="nota" class="step-note">{{ nota }}</p>
  </div>
</template>
