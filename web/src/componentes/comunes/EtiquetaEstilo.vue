<script setup lang="ts">
import { STYLES, styleOf } from '../../juego/datos/estilos.js'
import { useJuego } from '../../vue/juego'

const props = defineProps<{ de: { name: string; style?: string } }>()

const v = useJuego(() => {
  const estilo = styleOf(props.de) as string
  return {
    estilo,
    clase: `st-${estilo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()}`,
    explicacion: (STYLES as Record<string, { txt: string }>)[estilo]!.txt,
  }
})
</script>

<template>
  <span :class="['style-tag', v.clase]" :title="v.explicacion">{{ v.estilo }}</span>
</template>
