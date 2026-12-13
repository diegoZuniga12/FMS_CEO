<script setup lang="ts">
import { computed } from 'vue'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import type { Patrocinador } from '../../tipos'

const props = defineProps<{ de: Patrocinador; grande?: boolean }>()

const imagen = computed(() => (props.de.name === 'Playz' ? (EXTRA_IMG as Record<string, string>).sp_playz : undefined))

/** Nombre abreviado para que quepa en la insignia. */
const texto = computed(() => {
  const corto = props.de.name.replace(/ Energy| Music| Sports| G$/, '')
  const siglas = corto.length > 8 ? corto.split(/[\s-]/).map((p) => p[0]).join('').slice(0, 3).toUpperCase() : corto
  return siglas === 'P' ? 'PS' : siglas
})

const letra = computed(() => {
  const n = texto.value.length
  if (n <= 4) return props.grande ? 14 : 12
  if (n <= 6) return props.grande ? 11.5 : 10
  return props.grande ? 10 : 8.5
})
</script>

<template>
  <span v-if="imagen" :class="['sp-badge sp-img', { big: grande }]" :title="de.name"><img :src="imagen" :alt="de.name"></span>
  <span v-else :class="['sp-badge', { big: grande }]" :style="`background:${de.bg};color:${de.fg};font-size:${letra}px`" :title="de.name">{{ texto }}</span>
</template>
