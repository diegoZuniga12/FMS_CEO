<script setup lang="ts">
import { RB_INT, rbNeedsVote } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Cartel from '../comunes/Cartel.vue'
import { dentroDe } from '../navegacion/proxima-fecha'
import { podioDirecto } from './plazas'
import { abrirVotacion } from './votacion'

/** El Internacional de Red Bull, arriba del todo: adonde llevan los demás torneos. */
const LADOS = 2

const v = useJuego(() => {
  const s = temporada()
  const { inter } = s.rb
  const jugado = !!inter.played
  const directos = podioDirecto(s).slice(0, LADOS).map((id) => ({ id, dato: 'Clasificado por podio' }))
  const antes = inter.voted ? 'Los dieciséis ya están decididos' : `Votación de comodines: ${fmtDay(s.year, inter.voteDay)}`
  return {
    jugado,
    votar: s.phase === 'live' && !!rbNeedsVote(s, s.day),
    cuando: jugado ? 'Jugado' : s.phase === 'live' ? dentroDe(inter.day - s.day) : '',
    lugar: `${fmtDay(s.year, inter.day)}, en ${inter.sede}`,
    lados: jugado ? [{ id: inter.champion!, dato: 'Campeón' }] : directos,
    detalle: jugado ? `${freestyler(inter.champion!).name} ganó la final a ${freestyler(inter.runnerUp!)?.name ?? '—'}` : antes,
  }
})
</script>

<template>
  <Cartel :clave="RB_INT.key" :lados="v.lados">
    <p class="cartel-cuando"><b v-if="v.cuando">{{ v.cuando }}</b> {{ v.lugar }}</p>
    <h2 class="cartel-grande">{{ RB_INT.name }}</h2>
    <p class="cartel-asunto">{{ v.detalle }}</p>
    <div class="cartel-botones">
      <button v-if="v.votar" type="button" class="btn small primary" @click="abrirVotacion()">Votar comodines</button>
      <button type="button" class="btn small" @click="goto('redbull', { key: RB_INT.key })">{{ v.jugado ? 'Ver el cuadro' : 'Ver clasificados' }}</button>
    </div>
  </Cartel>
</template>
