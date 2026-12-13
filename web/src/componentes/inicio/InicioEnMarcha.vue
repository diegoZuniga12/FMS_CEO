<script setup lang="ts">
import { temporada, useJuego } from '../../vue/juego'
import AvisoFinTemporada from './AvisoFinTemporada.vue'
import AvisoNegativo from './AvisoNegativo.vue'
import CabeceraEmpresa from './CabeceraEmpresa.vue'
import CartelInicio from './CartelInicio.vue'
import LigasEnMarcha from './LigasEnMarcha.vue'
import Noticias from './Noticias.vue'
import ProximasFechas from './ProximasFechas.vue'

/** Inicio con la temporada empezada o ya terminada. A la izquierda, lo que juegas; a la derecha, lo que pasa. */
const enJuego = useJuego(() => temporada().phase === 'live')
</script>

<template>
  <CabeceraEmpresa />
  <AvisoNegativo />
  <AvisoFinTemporada />
  <div class="inicio">
    <div class="inicio-juego"><CartelInicio /><LigasEnMarcha /></div>
    <div class="inicio-pasa"><ProximasFechas v-if="enJuego" /><Noticias /></div>
  </div>
</template>
