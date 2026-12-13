<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import LogoCabecera from '../comunes/LogoCabecera.vue'
import type { EstadoElite } from './elite'

/** World Series e Internacional: la cima. No se pintan como una liga más. */
const props = defineProps<{ e: EstadoElite; corta?: boolean }>()
const abrir = (): void => { if (props.e.puerta.clave === INTL.key) goto('intl'); else goto('league', { key: props.e.puerta.clave }) }
</script>

<template>
  <button type="button" :class="['elite', { corta, cerrada: !e.puerta.activa }]" @click="abrir">
    <LogoCabecera :clave="e.puerta.clave" />
    <span class="elite-t"><strong>{{ e.puerta.nombre }}</strong><span>{{ e.linea }}</span><small v-if="!corta">{{ e.detalle }}</small></span>
    <span class="elite-lado"><span class="mu-tier t-GOD" title="La categoría más alta">GOD</span><span :class="['status', e.tono]">{{ e.chip }}</span></span>
    <span v-if="!e.puerta.abierta && !e.puerta.activa" class="elite-pasos" aria-hidden="true"><i v-for="n in e.puerta.de" :key="n" :class="{ si: n <= e.puerta.hay }"></i></span>
  </button>
</template>
