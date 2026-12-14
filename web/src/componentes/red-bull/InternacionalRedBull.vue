<script setup lang="ts">
import { LOCAL_BONUS, RB_INT } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { temporada, useJuego } from '../../vue/juego'
import Pestanas from '../comunes/Pestanas.vue'
import { Texto } from '../comunes/Texto'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import CabeceraRedBull from './CabeceraRedBull.vue'
import Clasificados from './Clasificados.vue'
import YaClasificados from './YaClasificados.vue'

const PESTANAS = [{ clave: 'cuadro', titulo: 'El cuadro' }, { clave: 'gente', titulo: 'Clasificados' }]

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
  <div :class="['rb-pantalla', { 'con-pestanas': v.jugado }]">
    <CabeceraRedBull :titulo="v.titulo" volver><Texto :t="v.aviso" /></CabeceraRedBull>
    <Pestanas v-if="v.jugado" id="rb_int" :pestanas="PESTANAS">
      <template #cuadro><CuadroConPodio :de="v.inter" /></template>
      <template #gente><Clasificados /></template>
    </Pestanas>
    <Clasificados v-else-if="v.votado" />
    <YaClasificados v-else />
  </div>
</template>
