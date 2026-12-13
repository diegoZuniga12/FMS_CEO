<script setup lang="ts">
import { avatarDivStyle, photoOf } from '../../juego/datos/constantes.js'
import { useJuego } from '../../vue/juego'

type Persona = { name: string; country?: string; photo?: string | null }

const props = withDefaults(defineProps<{ de: Persona | undefined; tam: number; letra?: number }>(), { letra: undefined })

const v = useJuego(() => ({
  foto: photoOf(props.de) as string | null,
  inicial: props.de?.name[0] ?? '?',
  fondo: avatarDivStyle(props.de),
}))
</script>

<template>
  <span class="mini-avatar" :style="`width:${tam}px;height:${tam}px;font-size:${letra ?? Math.round(tam * 0.5)}px;${v.fondo}`">
    <img v-if="v.foto" :src="v.foto" alt=""><template v-else>{{ v.inicial }}</template>
  </span>
</template>
