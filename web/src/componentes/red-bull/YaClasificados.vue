<script setup lang="ts">
import { RB_COMODINES, rbNeedsVote } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { temporada, useJuego } from '../../vue/juego'
import Panel from '../mundo/Panel.vue'
import Participante from './Participante.vue'
import { plazasDe } from './plazas'
import { abrirVotacion } from './votacion'

/** Antes de la votación: las dieciséis plazas del Internacional, las ocupadas y las que faltan. */
const v = useJuego(() => {
  const s = temporada()
  const { ocupadas, libres, campeonesPorDecidir } = plazasDe(s)
  return {
    ocupadas,
    libres,
    nota: `Faltan ${libres.length} plazas: ${campeonesPorDecidir} campeones por decidir y ${RB_COMODINES} comodines por votación (${fmtDay(s.year, s.rb.inter.voteDay)})`,
    votar: s.phase === 'live' && !!rbNeedsVote(s, s.day),
  }
})
</script>

<template>
  <Panel titulo="Ya clasificados" :nota="v.nota">
    <template v-if="v.votar" #lado><button type="button" class="btn small primary" @click="abrirVotacion()">Votar ahora</button></template>
    <div class="plazas">
      <Participante v-for="c in v.ocupadas" :id="c.id" :key="c.id" :motivo="c.motivo" />
      <div v-for="(l, i) in v.libres" :key="i" class="plaza libre"><span class="plaza-txt"><strong>{{ l.cuando || 'Libre' }}</strong><small>{{ l.que }}</small></span></div>
    </div>
  </Panel>
</template>
