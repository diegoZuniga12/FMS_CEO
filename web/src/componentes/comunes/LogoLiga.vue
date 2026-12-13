<script setup lang="ts">
import { computed } from 'vue'
import { LOGOS, ldef, RB_LOGO } from '../../juego/datos/constantes.js'
import { isRB } from '../../juego/competiciones/red-bull.js'

const props = withDefaults(defineProps<{ clave: string; tam?: number }>(), { tam: undefined })

const logo = computed(() => (LOGOS as Record<string, string>)[props.clave])
const fondo = computed(() => ldef(props.clave)?.badge)
const medida = computed(() => (props.tam ? `;width:${props.tam}px;height:${props.tam}px;border-radius:${Math.round(props.tam / 4)}px` : ''))
</script>

<template>
  <img v-if="isRB(clave) || clave === 'vote'" class="lg-logo rb-logo" :src="RB_LOGO" alt="" style="width:18px;height:18px">
  <img v-else-if="logo" class="lg-logo" :src="logo" alt="" :style="`width:${tam ?? 18}px;height:${tam ?? 18}px`">
  <span v-else class="lg-dot" :style="`background:${fondo}${medida}`"></span>
</template>
