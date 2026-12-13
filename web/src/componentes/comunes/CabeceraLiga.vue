<script setup lang="ts">
import { INTL, isWS } from '../../juego/datos/constantes.js'
import LogoCabecera from './LogoCabecera.vue'

defineProps<{ clave: string; titulo: string }>()
</script>

<template>
  <div :class="['detail-head', { 'de-elite': isWS(clave) || clave === INTL.key }]">
    <LogoCabecera :clave="clave" />
    <h1>{{ titulo }}</h1>
  </div>
</template>
