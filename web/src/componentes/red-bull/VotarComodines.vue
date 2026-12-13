<script setup lang="ts">
import { confirmarComodines, RB_COMODINES, RB_INT, RB_NATS, rbCandidates, rbdef, rbEvent, votarComodin } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import type { TorneoRedBull } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import CandidatoComodin from './CandidatoComodin.vue'
import { abrirResultado } from './votacion'

const v = useJuego(() => {
  const s = temporada()
  const votos: string[] = [...(estado().ui.rbVotes ?? [])]
  const nacionales = RB_NATS.map((n) => rbEvent(s, n.key) as TorneoRedBull)
  const nacionalDe = (id: string): string => rbdef(nacionales.find((t) => t.runnerUp === id)!.key)!.short
  return {
    votos: votos.length,
    sede: s.rb.inter.sede,
    dia: fmtDay(s.year, s.rb.inter.day),
    candidatos: (rbCandidates(s) as string[]).map((id) => ({ id, votado: votos.includes(id), detalle: ` · 2º RB ${nacionalDe(id)}` })),
  }
})

function enviar(): void {
  if (confirmarComodines()) abrirResultado()
}
</script>

<template>
  <h3>Votación · {{ RB_INT.name }}</h3>
  <p class="step-note" style="margin-bottom:12px;">Estos son los subcampeones de cada nacional. Tres irán al Internacional ({{ v.sede }}, {{ v.dia }}). Tus votos cuentan, pero la fama de cada uno pesa más.</p>
  <div class="vote-grid">
    <button v-for="(c, i) in v.candidatos" :key="i" :class="['vote-card', { on: c.votado }]" :aria-pressed="c.votado" @click="votarComodin(c.id)"><CandidatoComodin :id="c.id" :detalle="c.detalle" :marcado="c.votado" /></button>
  </div>
  <div class="modal-actions"><span class="step-note" style="margin-right:auto">Votos <b>{{ v.votos }}</b>/{{ RB_COMODINES }}</span><button class="btn primary" :disabled="v.votos !== RB_COMODINES" @click="enviar">Enviar votos</button></div>
</template>
