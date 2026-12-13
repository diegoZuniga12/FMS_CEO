<script setup lang="ts">
/** Las jornadas como casillas del acta: se salta a cualquiera con un clic. */
defineProps<{ total: number; jugadas: number; vista: number }>()
defineEmits<{ ver: [j: number] }>()
</script>

<template>
  <div class="sel-jornadas" role="group" aria-label="Elegir jornada">
    <button v-for="n in total" :key="n" type="button" :class="{ si: n <= jugadas, toca: n === jugadas + 1 }" :aria-pressed="n === vista + 1" :aria-label="`Jornada ${n}${n <= jugadas ? ', jugada' : ''}`" @click="$emit('ver', n - 1)">{{ n }}</button>
  </div>
</template>
