<script setup lang="ts">
import { estado, repintar, useJuego } from '../../vue/juego'

const doble = useJuego(() => !!estado().ui.x2)

function cambiar(): void {
  estado().ui.x2 = !doble.value
  repintar()
}
</script>

<template>
  <button :class="['btn', 'small', 'ghost', 'x2-btn', { on: doble }]" :aria-pressed="doble" title="Doble de velocidad" @click="cambiar">X2</button>
</template>
