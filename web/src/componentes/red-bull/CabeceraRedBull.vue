<script setup lang="ts">
import { RB_LOGO } from '../../juego/datos/constantes.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'

defineProps<{ titulo: string; volver?: boolean }>()
</script>

<template>
  <div v-if="volver" class="back-link" @click="goto('redbull')">‹ Red Bull</div>
  <div class="detail-head"><img class="rb-mark" :src="RB_LOGO" alt="Red Bull Batalla"><h1>{{ titulo }}</h1></div>
</template>
