<script setup lang="ts">
import type { Tier } from '../../mundo/tipos'

/** Categoría de una competencia: GOD, S, A, B o C. */
defineProps<{ t: Tier }>()
</script>

<template><span :class="['mu-tier', `t-${t}`]" :title="`Categoría ${t}`">{{ t }}</span></template>
