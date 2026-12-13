<script setup lang="ts">
import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'

defineProps<{ titulo: string }>()

function volver(): void {
  estado().ui.menuMode = null
  render()
}
</script>

<template>
  <div class="mm-head"><button class="btn ghost" @click="volver">‹ Volver</button><h1>{{ titulo }}</h1><slot></slot></div>
</template>
