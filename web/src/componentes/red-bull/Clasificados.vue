<script setup lang="ts">
import { freestyler, temporada, useJuego } from '../../vue/juego'
import TarjetaFreestyler from '../freestylers/TarjetaFreestyler.vue'

/** Después de la votación: los 16 del Internacional y por qué entró cada uno. */
const nombres = (ids: string[]): string => ids.map((id) => freestyler(id)?.name ?? '—').join(', ')

const v = useJuego(() => {
  const { qualifiers, reasons, sede, userVotes, votedIn } = temporada().rb.inter
  return {
    clasificados: qualifiers.map((id) => ({ id, motivo: reasons[id], local: freestyler(id).country === sede })),
    votos: userVotes.length ? nombres(userVotes) : 'no votaste',
    elegidos: nombres(votedIn),
  }
})
</script>

<template>
  <div class="section-title"><h2>Clasificados</h2></div>
  <div class="fl-grid">
    <TarjetaFreestyler v-for="c in v.clasificados" :id="c.id" :key="c.id"><span class="tag-mini rb-seed">{{ c.motivo }}</span><template v-if="c.local">{{ ' ' }}<span class="tag-mini rb-local">Local</span></template></TarjetaFreestyler>
  </div>
  <div class="section-title"><h2>Votación</h2></div>
  <p class="step-note">Tus votos: {{ v.votos }}. Elegidos: {{ v.elegidos }}.</p>
</template>
