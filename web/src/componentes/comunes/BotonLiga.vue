<script setup lang="ts">
import { computed } from 'vue'
import { ldef } from '../../juego/datos/constantes.js'
import LogoLiga from './LogoLiga.vue'

/** Pestaña con el logo y las siglas de una liga. */
const props = defineProps<{ clave: string; elegida: boolean; texto?: string }>()

const siglas = computed(() => props.texto ?? ldef(props.clave)!.short)
</script>

<template>
  <button :class="['hs-tab', { on: elegida }]"><LogoLiga :clave="clave" :tam="20" /><span>{{ siglas }}</span></button>
</template>
