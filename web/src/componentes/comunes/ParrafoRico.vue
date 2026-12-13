<script setup lang="ts">
import TextoRico from './TextoRico.vue'
import type { Parrafo } from './texto-rico'

defineProps<{ de: Parrafo }>()
</script>

<template>
  <p :class="de.clase" :style="de.centrado ? 'text-align:center' : undefined"><TextoRico :de="de.piezas" /></p>
</template>
