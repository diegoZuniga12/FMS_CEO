<script setup lang="ts">
import { fname } from '../../juego/nucleo/estado.js'
import { temporada, useJuego } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import { Texto } from '../comunes/Texto'
import VentanaExhibicion from './VentanaExhibicion.vue'

/** Abre la ventana de la exhibición de la próxima jornada; si ya está cerrada, dice quiénes son. */
const props = defineProps<{ clave: string; j: number; conNombres?: boolean }>()

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const ex = L.exhib?.[props.j]
  return {
    proxima: s.phase === 'live' && !L.finished && props.j === L.played && !ex?.m,
    duelo: ex ? `${fname(ex.a)} vs ${fname(ex.b)}` : '',
  }
})

const abrir = (): void => abrirVentana(VentanaExhibicion, { clave: props.clave }, { clase: 'mu invitar', tema: props.clave })
</script>

<template>
  <button v-if="v.proxima" type="button" :class="['btn small exhib-boton', { lista: v.duelo }]" :title="v.duelo || 'Añadir una batalla de exhibición a esta jornada'" @click="abrir"><Texto t="🎤" /> <span>{{ v.duelo && conNombres ? v.duelo : 'Exhibición' }}</span></button>
</template>
