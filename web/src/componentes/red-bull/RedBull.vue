<script setup lang="ts">
import { temporada, useJuego } from '../../vue/juego'
import Panel from '../mundo/Panel.vue'
import CabeceraRedBull from './CabeceraRedBull.vue'
import CartelInternacional from './CartelInternacional.vue'
import CartelTorneo from './CartelTorneo.vue'

/** Todos los torneos de Red Bull de la temporada. */
const v = useJuego(() => {
  const s = temporada()
  const torneos = [...s.rb.events].sort((a, b) => a.day - b.day)
  const jugados = torneos.filter((e) => e.played).length
  return {
    anio: s.year,
    torneos,
    siguiente: s.phase === 'live' ? torneos.find((e) => !e.played)?.key : undefined,
    nota: s.rb.drawn ? `${jugados} de ${torneos.length} jugados` : 'Los participantes se anuncian al empezar la temporada',
  }
})
</script>

<template>
  <div class="rb-pantalla">
    <CabeceraRedBull :titulo="`Red Bull Batalla ${v.anio}`" />
    <CartelInternacional />
    <Panel titulo="Clasificatorios" :nota="v.nota">
      <div class="rb-carteles"><CartelTorneo v-for="e in v.torneos" :key="e.key" :de="e" :toca="e.key === v.siguiente" /></div>
    </Panel>
    <p class="rb-pie">Al Internacional van los campeones, el podio del anterior (que no juega nacionales) y 3 subcampeones por votación. El Torneo de Plazas reúne a uno por país de los que se quedaron fuera.</p>
  </div>
</template>
