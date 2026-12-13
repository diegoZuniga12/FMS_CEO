<script setup lang="ts">
import { computed } from 'vue'
import { LOGOS, ldef } from '../../juego/datos/constantes.js'

/** Logo grande de una liga para los títulos; si no tiene, sus siglas sobre su color. */
const props = defineProps<{ clave: string }>()

const def = computed(() => ldef(props.clave)!)
const logo = computed(() => (LOGOS as Record<string, string>)[props.clave])
</script>

<template>
  <span class="logo-slot"><img v-if="logo" :src="logo" :alt="def.name"><span v-else :style="`background:${def.badge};color:${def.fg}`">{{ def.short }}</span></span>
</template>
