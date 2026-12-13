<script setup lang="ts">
/** Centro de la pantalla y, debajo, los botones. */
defineProps<{ conLista?: boolean }>()
</script>

<template>
  <div :class="['fm-stage', { sum: conLista }]"><slot /></div>
  <div class="rbs-bottom"><slot name="botones" /></div>
</template>
