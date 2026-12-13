<script setup lang="ts">
import { avatarDivStyle, photoOf } from '../../juego/datos/constantes.js'
import type { Freestyler } from '../../tipos'
import { useJuego } from '../../vue/juego'

/** Foto de un freestyler, o su inicial si no tiene. El tamaño y la forma los da la clase de quien lo usa. */
const props = withDefaults(defineProps<{ de: Freestyler; etiqueta?: 'div' | 'span' }>(), { etiqueta: 'div' })

const v = useJuego(() => ({
  foto: photoOf(props.de) as string | null,
  inicial: props.de.name[0],
  fondo: avatarDivStyle(props.de),
}))
</script>

<template>
  <component :is="etiqueta" :style="v.fondo"><img v-if="v.foto" :src="v.foto" alt=""><template v-else>{{ v.inicial }}</template></component>
</template>
