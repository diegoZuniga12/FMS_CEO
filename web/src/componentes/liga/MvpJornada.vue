<script setup lang="ts">
import { fname } from '../../juego/nucleo/estado.js'
import { fpt } from '../../juego/simulacion/batallas-fms.js'
import { openFMSShow } from '../shows/jornada/jornada'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import { jornadaVista } from './jornada-vista'

const props = defineProps<{ clave: string }>()

const v = useJuego(() => {
  const L = temporada().leagues[props.clave]!
  const j = jornadaVista(L, props.clave)
  const mvp = j < L.played ? L.mvps?.[j] : undefined
  return mvp ? { j, nombre: fname(mvp.id), puntos: fpt(mvp.pts), seVe: (L.rounds[j] ?? []).some((m) => m?.d?.s) } : null
})
</script>

<template>
  <div v-if="v" class="jornada-foot"><span><Texto t="⭐ MVP:" /> <b>{{ v.nombre }}</b> · {{ v.puntos }} pts</span><button v-if="v.seVe" class="btn small" @click="openFMSShow(clave, v.j)"><Texto t="▶ Ver jornada" /></button></div>
</template>
