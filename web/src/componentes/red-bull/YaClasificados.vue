<script setup lang="ts">
import { rbdef, rbFirstPodium, rbNeedsVote, rbOn, rbPrevSeason } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import type { Temporada } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import TarjetaFreestyler from '../freestylers/TarjetaFreestyler.vue'
import { abrirVotacion } from './votacion'

/** Antes de la votación: quién tiene ya plaza en el Internacional. */
const PLAZAS = 16
const CAMPEONES = 10

function podioAnterior(s: Temporada): string[] {
  const antes = rbPrevSeason(s) as unknown as Temporada | null
  if (!antes || !rbOn(antes) || !antes.rb.inter.played) return rbFirstPodium() as string[]
  const { champion, runnerUp, third } = antes.rb.inter
  return [champion, runnerUp, third] as string[]
}

const v = useJuego(() => {
  const s = temporada()
  const { drawn, interPodium, events, inter } = s.rb
  const jugados = events.filter((e) => e.played)
  const clasificados = [
    ...interPodium.map((id) => ({ id, motivo: 'Podio anterior' })),
    ...jugados.map((e) => ({ id: e.champion!, motivo: `Campeón ${rbdef(e.key)!.short}` })),
  ]
  return {
    sorteado: !!drawn,
    clasificados,
    podio: drawn ? '' : podioAnterior(s).map((id) => freestyler(id)?.name ?? '—').join(', '),
    faltan: PLAZAS - clasificados.length,
    porDecidir: Math.max(0, CAMPEONES - jugados.length),
    diaVotacion: fmtDay(s.year, inter.voteDay),
    votar: s.phase === 'live' && !!rbNeedsVote(s, s.day),
  }
})
</script>

<template>
  <div class="section-title"><h2>Ya clasificados</h2></div>
  <div v-if="v.sorteado" class="fl-grid">
    <TarjetaFreestyler v-for="(c, i) in v.clasificados" :id="c.id" :key="i">{{ ' ' }}<span class="tag-mini rb-seed">{{ c.motivo }}</span></TarjetaFreestyler>
  </div>
  <p v-else class="step-note">Podio del último Internacional (clasificado directo): {{ v.podio }}.</p>
  <p class="step-note" style="margin-top:10px;">Faltan {{ v.faltan }} plazas: {{ v.porDecidir }} campeones por decidir y 3 comodines por votación ({{ v.diaVotacion }}).</p>
  <button v-if="v.votar" class="btn primary" @click="abrirVotacion()">Votar ahora</button>
</template>
