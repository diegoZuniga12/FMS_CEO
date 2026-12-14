<script setup lang="ts">
import { freestyler } from '../../../vue/juego'
import Retrato from '../../comunes/Retrato.vue'
import { Texto } from '../../comunes/Texto'
import type { DatosCelebracion } from './celebraciones'

/** El campeón a pantalla completa, con confeti. */
const props = defineProps<{ datos: DatosCelebracion; alCerrar: () => void }>()

const PAPELES = 90
/** El nombre ocupa el ancho que hay: cuanto más corto, más grande, hasta un tope. */
const LETRAS_MINIMAS = 6
/** Lo que sube por encima de la mayúscula necesita su hueco. */
const TILDE = /[ÁÉÍÓÚÜÑ]/i

const campeon = freestyler(props.datos.id)
const azar = (desde: number, hasta: number): number => desde + Math.random() * (hasta - desde)

const confeti = Array.from({ length: PAPELES }, (_, i) => {
  const ancho = azar(6, 13)
  return {
    left: `${azar(0, 100)}%`,
    background: props.datos.colores[i % props.datos.colores.length],
    width: `${ancho}px`,
    height: `${ancho * 0.45}px`,
    animationDelay: `${azar(0, 2.6)}s`,
    animationDuration: `${azar(2.6, 5)}s`,
    transform: `rotate(${azar(0, 360)}deg)`,
  }
})
</script>

<template>
  <div :class="['cel', `cel-${datos.estilo}`]" :style="`--celc:${datos.colores[0]};--letras:${Math.max(campeon.name.length, LETRAS_MINIMAS)}`" role="dialog" :aria-label="datos.titulo">
    <div class="cel-rays" aria-hidden="true"></div>
    <div class="cel-confetti" aria-hidden="true"><i v-for="(p, i) in confeti" :key="i" :style="p"></i></div>
    <div class="cel-body">
      <img class="cel-logo" :src="datos.logo" alt="">
      <div class="cel-kicker">{{ datos.antetitulo }}</div>
      <Retrato class="cel-face trama" :de="campeon" />
      <div class="cel-icon"><Texto :t="datos.icono" /></div>
      <div :class="['cel-name', { tilde: TILDE.test(campeon.name) }]">{{ campeon.name }}</div>
      <div class="cel-title">{{ datos.titulo }}</div>
      <div class="cel-sub">{{ datos.detalle }}</div>
      <button class="btn primary cel-btn" @click="alCerrar">Continuar</button>
    </div>
  </div>
</template>
