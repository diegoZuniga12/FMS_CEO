<script setup lang="ts">
import { STYLE_NAMES } from '../../juego/datos/estilos.js'

/** Los dos estilos favoritos de un jurado. Escribe en la lista del borrador que recibe. */
const props = defineProps<{ elegidos: string[] }>()
const lista = props.elegidos
</script>

<template>
  <div class="db-jd-likes"><select v-for="i in [0, 1]" :key="i" v-model="lista[i]" :aria-label="`Estilo ${i + 1}`"><option v-for="st in STYLE_NAMES" :key="st">{{ st }}</option></select></div>
</template>
