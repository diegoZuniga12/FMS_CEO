<script setup lang="ts">
import { Texto } from './Texto'
import type { Pieza } from './texto-rico'

defineProps<{ de: Pieza[] }>()
</script>

<template>
  <template v-for="(t, i) in de" :key="i"><Texto v-if="typeof t === 'string'" :t="t" /><b v-else :class="t.clase"><Texto :t="t.texto" /></b></template>
</template>
