<script setup lang="ts">
defineProps<{ tramos: { clase: string; texto: string }[] }>()
</script>

<template>
  <div class="gap-list"><span v-for="(t, i) in tramos" :key="i" :class="['gap', t.clase]">{{ t.texto }}</span></div>
</template>
