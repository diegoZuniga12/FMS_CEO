<script setup lang="ts">
import Enfrentamiento from './Enfrentamiento.vue'

const NADIE = { quien: undefined, nombre: 'Por decidir' }
</script>

<template>
  <Enfrentamiento class="q-match" :a="NADIE" :b="NADIE" />
</template>
