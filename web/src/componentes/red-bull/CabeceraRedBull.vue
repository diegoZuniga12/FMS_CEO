<script setup lang="ts">
import { RB_LOGO } from '../../juego/datos/constantes.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'

/** Título de una pantalla de Red Bull. En el hueco va la línea que explica el torneo. */
defineProps<{ titulo: string; volver?: boolean }>()
</script>

<template>
  <header class="rb-cabeza">
    <img class="rb-mark" :src="RB_LOGO" alt="">
    <div><h1>{{ titulo }}</h1><p v-if="$slots.default"><slot></slot></p></div>
    <button v-if="volver" type="button" class="btn small" @click="goto('redbull')">Todos los torneos</button>
  </header>
</template>
