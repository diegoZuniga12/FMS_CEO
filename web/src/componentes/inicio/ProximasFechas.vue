<script setup lang="ts">
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { temporada, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import Panel from '../mundo/Panel.vue'
import { escribirFecha, proximasFechas } from '../navegacion/proxima-fecha'

/** Lo que viene después de la fecha del cartel. */
const CUANTAS = 5

const fechas = useJuego(() => {
  const s = temporada()
  return proximasFechas(s, CUANTAS + 1).slice(1).map((f) => escribirFecha(f, s))
})
</script>

<template>
  <Panel titulo="Después">
    <template #lado><button type="button" class="enlace" @click="goto('calendar')">Ver calendario</button></template>
    <ol v-if="fechas.length" class="agenda">
      <li v-for="(f, i) in fechas" :key="i"><time>{{ f.dia }}</time><LogoLiga :clave="f.clave" /><b>{{ f.nombre }}</b><small>{{ f.detalle }}</small></li>
    </ol>
    <p v-else class="step-note">No quedan más fechas este año.</p>
  </Panel>
</template>
