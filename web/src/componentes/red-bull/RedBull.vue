<script setup lang="ts">
import { RB_INT, rbdef, rbNeedsVote } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'
import CabeceraRedBull from './CabeceraRedBull.vue'
import EstadoTorneo from './EstadoTorneo.vue'
import { abrirVotacion } from './votacion'

/** Todos los torneos de Red Bull de la temporada. */
const v = useJuego(() => {
  const s = temporada()
  const { inter, events, drawn } = s.rb
  return {
    anio: s.year,
    votar: s.phase === 'live' && !!rbNeedsVote(s, s.day),
    inter: {
      dia: inter.day, jugado: !!inter.played, sede: inter.sede,
      detalle: inter.played ? `🏆 ${freestyler(inter.champion!).name}` : `Votación: ${fmtDay(s.year, inter.voteDay)}`,
    },
    clasificatorios: [...events].sort((a, b) => a.day - b.day).map((e) => ({
      clave: e.key, nombre: rbdef(e.key)!.name, dia: e.day, jugado: !!e.played,
      campeon: e.played ? freestyler(e.champion!).name : '',
      participantes: drawn ? `${e.participants.length} participantes · ${e.seeds.length} por podio` : 'Participantes al iniciar temporada',
    })),
  }
})
</script>

<template>
  <CabeceraRedBull :titulo="`Red Bull Batalla ${v.anio}`" />
  <div v-if="v.votar" class="banner">La votación de comodines está abierta.&nbsp;<button class="btn small primary" @click="abrirVotacion()">Votar</button></div>
  <div class="step rb-inter-card" @click="goto('redbull', { key: RB_INT.key })">
    <div style="display:flex;align-items:center;gap:10px;font-weight:700;"><LogoLiga :clave="RB_INT.key" :tam="18" /> {{ RB_INT.name }}<span class="top-spacer"></span><EstadoTorneo :dia="v.inter.dia" :jugado="v.inter.jugado" /></div>
    <div class="hype-row" style="justify-content:space-between;"><span><Texto t="📍 Sede: " /><b style="text-align:left">{{ v.inter.sede }}</b></span><span><Texto :t="v.inter.detalle" /></span></div>
  </div>
  <div class="section-title"><h2>Clasificatorios</h2></div>
  <div class="league-toggle-grid" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));">
    <div v-for="e in v.clasificatorios" :key="e.clave" class="step" style="cursor:pointer" @click="goto('redbull', { key: e.clave })">
      <div style="display:flex;align-items:center;gap:8px;font-weight:700;"><LogoLiga :clave="e.clave" :tam="18" /> {{ e.nombre }}<span class="top-spacer"></span><EstadoTorneo :dia="e.dia" :jugado="e.jugado" /></div>
      <div class="hype-row" style="justify-content:space-between;"><span v-if="e.jugado">Campeón: <b style="text-align:left">{{ e.campeon }}</b></span><span v-else>{{ e.participantes }}</span></div>
    </div>
  </div>
  <p class="step-note" style="margin-top:12px;">Cada campeón va al Internacional, junto al podio del último Internacional (que no juega nacionales) y 3 subcampeones elegidos por votación. El Torneo de Plazas reúne a uno por país de los que se quedaron fuera.</p>
</template>
