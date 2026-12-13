<script setup lang="ts">
import { Texto } from './Texto'
import type { Boton } from './boton'

/** Fila de botones al pie de una ventana. */
defineProps<{ de: Boton[] }>()
</script>

<template>
  <div class="modal-actions"><button v-for="b in de" :key="b.texto" :class="['btn', b.tipo]" :disabled="b.bloqueado" @click="b.accion()"><template v-if="b.bandera"><Texto :t="b.bandera" imagenes />{{ ' ' }}</template>{{ b.texto }}</button></div>
</template>
