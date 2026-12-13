<script setup lang="ts">
import { LOCAL_BONUS, RB_INT } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import CabeceraRedBull from './CabeceraRedBull.vue'
import Clasificados from './Clasificados.vue'
import YaClasificados from './YaClasificados.vue'

const v = useJuego(() => {
  const s = temporada()
  const { inter } = s.rb
  return {
    titulo: `${RB_INT.name} ${s.year}`,
    aviso: `📍 ${inter.sede} · ${fmtDay(s.year, inter.day)}. Los freestylers de ${inter.sede} juegan como locales (+${LOCAL_BONUS} de nivel en sus batallas).`,
    inter,
    jugado: !!inter.played,
    votado: !!inter.voted,
  }
})
</script>

<template>
  <CabeceraRedBull :titulo="v.titulo" volver />
  <div class="banner"><span><Texto :t="v.aviso" /></span></div>
  <CuadroConPodio v-if="v.jugado" :de="v.inter" />
  <Clasificados v-if="v.votado" />
  <YaClasificados v-else />
</template>
