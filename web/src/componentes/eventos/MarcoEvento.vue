<script setup lang="ts">
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'

/** Cabecera común de las ventanas de «última hora». */
const props = defineProps<{ seccion: string; dia: number; titulo: string; cara?: string }>()

const v = useJuego(() => ({
  quien: props.cara ? freestyler(props.cara) : undefined,
  antetitulo: `${props.seccion} · ${fmtDay(temporada().year, props.dia)}`,
}))
</script>

<template>
  <div class="uq">
    <div v-if="v.quien" class="uq-face"><Retrato etiqueta="span" class="fm-face lg" :de="v.quien" /></div>
    <div class="st-kicker"><Texto :t="v.antetitulo" /></div><h3 style="margin:4px 0 10px"><Texto :t="titulo" /></h3>
    <slot />
  </div>
</template>
