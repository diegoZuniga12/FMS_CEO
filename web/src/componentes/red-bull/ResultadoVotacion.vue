<script setup lang="ts">
import { RB_INT } from '../../juego/competiciones/red-bull.js'
import { closeModal, goto, render } from '../../pantallas/nucleo/interfaz.js'
import { temporada, useJuego } from '../../vue/juego'
import CandidatoComodin from './CandidatoComodin.vue'

const candidatos = useJuego(() => {
  const { candidates, votedIn, userVotes } = temporada().rb.inter
  return candidates.map((id) => ({ id, entra: votedIn.includes(id), detalle: userVotes.includes(id) ? ' · tu voto' : '' }))
})

function verClasificados(): void {
  closeModal()
  goto('redbull', { key: RB_INT.key })
}
function seguir(): void {
  closeModal()
  render()
}
</script>

<template>
  <h3>Resultado de la votación</h3>
  <div class="vote-grid">
    <div v-for="(c, i) in candidatos" :key="i" :class="['vote-card', c.entra ? 'win' : 'out']"><CandidatoComodin :id="c.id" :detalle="c.detalle" :marcado="c.entra" /></div>
  </div>
  <div class="modal-actions"><button class="btn" @click="verClasificados">Ver clasificados</button><button class="btn primary" @click="seguir">Seguir</button></div>
</template>
