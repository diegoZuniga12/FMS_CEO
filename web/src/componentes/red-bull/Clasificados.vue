<script setup lang="ts">
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Panel from '../mundo/Panel.vue'
import Participante from './Participante.vue'

/** Después de la votación: los 16 del Internacional y por qué entró cada uno. */
const nombres = (ids: string[]): string => ids.map((id) => freestyler(id)?.name ?? '—').join(', ')

const v = useJuego(() => {
  const { qualifiers, reasons, sede, userVotes, votedIn } = temporada().rb.inter
  return {
    clasificados: qualifiers.map((id) => ({ id, motivo: reasons[id], local: freestyler(id).country === sede })),
    votos: userVotes.length ? `Votaste a ${nombres(userVotes)}` : 'No votaste',
    elegidos: nombres(votedIn),
  }
})
</script>

<template>
  <Panel titulo="Clasificados" :nota="`Comodines elegidos por votación: ${v.elegidos}. ${v.votos}.`">
    <div class="plazas"><Participante v-for="c in v.clasificados" :id="c.id" :key="c.id" :motivo="c.motivo" :local="c.local" /></div>
  </Panel>
</template>
