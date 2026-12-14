<script setup lang="ts">
/** Botones de la elección de cruces. En el hueco va el de la exhibición. */
defineProps<{ empezado: boolean; listo: boolean }>()
defineEmits<{ sortear: []; vaciar: []; confirmar: [] }>()
</script>

<template>
  <div class="cruces-pie">
    <button class="btn small" :disabled="listo" :title="empezado ? 'Completar al azar los que faltan' : 'Sortear todos los cruces'" @click="$emit('sortear')">{{ empezado ? 'Completar' : 'Sortear' }}</button>
    <button v-if="empezado" class="btn small ghost" @click="$emit('vaciar')">Vaciar</button>
    <slot></slot>
    <button class="btn small primary" :disabled="!listo" @click="$emit('confirmar')">Confirmar</button>
  </div>
</template>
