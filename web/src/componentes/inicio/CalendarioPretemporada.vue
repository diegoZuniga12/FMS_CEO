<script setup lang="ts">
import { GAP_OK, GAP_WARN } from '../../juego/datos/constantes.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { temporada, useJuego } from '../../vue/juego'
import Panel from '../mundo/Panel.vue'
import { fechasDe, plantillasCompletas } from './pretemporada'

const v = useJuego(() => {
  const s = temporada()
  const { puestas, total } = fechasDe(s)
  return { puestas, total, parte: total ? puestas / total : 0, abierto: plantillasCompletas(s) }
})
</script>

<template>
  <Panel titulo="Calendario" :nota="`${v.puestas} de ${v.total} fechas puestas`">
    <template #lado><button :class="['btn small', { primary: v.abierto && v.puestas < v.total }]" :disabled="!v.abierto" @click="goto('calendar', { from: 'dashboard' })">Abrir calendario</button></template>
    <div class="progress"><i :style="{ width: `${v.parte * 100}%` }"></i></div>
    <p class="step-note">{{ v.abierto ? `Más de ${GAP_OK} días sin eventos bajan el hype; más de ${GAP_WARN}, mucho. Un mes vacío cuesta reputación.` : 'Podrás ponerle fecha a cada jornada cuando todas las plantillas estén completas.' }}</p>
  </Panel>
</template>
