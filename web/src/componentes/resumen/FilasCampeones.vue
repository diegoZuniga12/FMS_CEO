<script setup lang="ts">
import { RB_INT, rbOn } from '../../juego/competiciones/red-bull.js'
import { INTL, ldef } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ num: number }>()

const filas = useJuego(() => {
  const s = temporadaNum(props.num)
  const conRedBull = rbOn(s) && !!s.rb.inter.champion
  return [
    ...s.activeKeys.map((clave) => ({ clave, nombre: ldef(clave)!.name, campeon: `🏆 ${fname(s.leagues[clave]!.finalStandings?.[0])}` })),
    ...(s.intl.champion ? [{ clave: INTL.key, nombre: INTL.name, campeon: `🌎 ${fname(s.intl.champion)}` }] : []),
    ...(conRedBull ? [{ clave: RB_INT.key, nombre: `${RB_INT.name} (${s.rb.inter.sede})`, campeon: `🔴 ${fname(s.rb.inter.champion)}` }] : []),
  ]
})
</script>

<template>
  <div v-for="f in filas" :key="f.clave" class="sum-row"><span><LogoLiga :clave="f.clave" /> {{ f.nombre }}</span><span><Texto :t="f.campeon" /></span></div>
</template>
