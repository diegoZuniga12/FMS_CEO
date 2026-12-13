<script setup lang="ts">
/** Siglas de una competencia u organización sobre su color. */
withDefaults(defineProps<{ siglas: string; color: string; tam?: number }>(), { tam: 34 })
</script>

<template>
  <span class="mu-escudo" :style="`--c:${color};width:${tam}px;height:${tam}px;font-size:${Math.round(tam * (siglas.length > 3 ? 0.32 : 0.4))}px`">{{ siglas }}</span>
</template>
