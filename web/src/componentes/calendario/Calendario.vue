<script setup lang="ts">
import { monthOf } from '../../juego/nucleo/fechas.js'
import { rostersComplete } from '../../juego/simulacion/calendario.js'
import { goto, render } from '../../pantallas/nucleo/interfaz.js'
import { isPC } from '../../pantallas/pc.js'
import type { Temporada } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import AnioCompleto from './AnioCompleto.vue'
import BarraMes from './BarraMes.vue'
import CalendarioVacio from './CalendarioVacio.vue'
import DistanciaEventos from './DistanciaEventos.vue'
import ElegirLiga from './ElegirLiga.vue'
import ExplicacionFechas from './ExplicacionFechas.vue'
import RejillaMes from './RejillaMes.vue'

// alto que ocupa en PC lo que hay encima de la rejilla
const ALTO_PRE = 215
const ALTO_EN_MARCHA = 170

// la primera vez se abre por el mes en el que va la temporada; luego, por el último que se vio
const mesActual = (s: Temporada): number => (s.phase === 'live' ? monthOf(s.year, s.day) : 0)
estado().ui.calMonth ??= mesActual(temporada())

const v = useJuego(() => {
  const s = temporada()
  const pre = s.phase === 'pre'
  return {
    anio: s.year,
    desdeInicio: estado().view.params?.from === 'dashboard',
    enPC: isPC(),
    pre,
    vacio: pre && !rostersComplete(s),
    mes: (estado().ui.calMonth ?? mesActual(s)) as number,
    alto: pre ? ALTO_PRE : ALTO_EN_MARCHA,
  }
})

function irAlMes(mes: number): void {
  estado().ui.calMonth = mes
  render()
}
</script>

<template>
  <div v-if="v.enPC && !v.vacio" class="pc-cal" :style="`--calh:${v.alto}px`">
    <div>
      <div class="pc-calhead">
        <div v-if="v.desdeInicio" class="back-link" @click="goto('dashboard')">‹ Inicio</div>
        <div class="detail-head"><h1>Calendario {{ v.anio }}</h1><button v-if="v.desdeInicio" class="btn small" style="margin-left:auto" @click="goto('dashboard')">Volver al inicio</button></div>
        <BarraMes :mes="v.mes" @ir="irAlMes" />
      </div>
      <ElegirLiga v-if="v.pre" />
      <RejillaMes :mes="v.mes" />
    </div>
    <aside>
      <ExplicacionFechas v-if="v.pre" />
      <AnioCompleto :mes="v.mes" @ir="irAlMes" />
      <DistanciaEventos />
    </aside>
  </div>
  <template v-else>
    <div v-if="v.desdeInicio" class="back-link" @click="goto('dashboard')">‹ Inicio</div>
    <div class="detail-head"><h1>Calendario {{ v.anio }}</h1><button v-if="v.desdeInicio" class="btn small" style="margin-left:auto" @click="goto('dashboard')">Volver al inicio</button></div>
    <CalendarioVacio v-if="v.vacio" />
    <template v-else>
      <template v-if="v.pre"><ExplicacionFechas /><ElegirLiga /></template>
      <BarraMes :mes="v.mes" @ir="irAlMes" />
      <RejillaMes :mes="v.mes" />
      <AnioCompleto :mes="v.mes" @ir="irAlMes" />
      <DistanciaEventos />
    </template>
  </template>
</template>
