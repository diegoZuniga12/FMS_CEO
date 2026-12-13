<script setup lang="ts">
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { fmtViews } from '../../juego/simulacion/batallas-fms.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { TorneoUnder } from '../../tipos'
import { freestyler, temporada } from '../../vue/juego'
import { definicionUnder, logoUnder } from '../comunes/logo-under'
import Retrato from '../comunes/Retrato.vue'
import PodioTorneo from './PodioTorneo.vue'

/** Competición under externa, al pulsarla en el calendario. */
const { ev } = defineProps<{ ev: TorneoUnder }>()

const s = temporada()
const def = definicionUnder(ev.key)
const logo = logoUnder(ev.key)

const batallas = (ev.battles ?? []).filter((m) => m.result).map((m) => {
  const { winner } = m.result!
  return {
    id: m.id,
    a: { quien: freestyler(m.a), clase: { w: winner === m.a } },
    b: { quien: freestyler(m.b!), clase: { w: winner !== m.a } },
    gana: freestyler(winner).name,
    visitas: fmtViews(m.views),
  }
})
</script>

<template>
  <h3><img v-if="logo" class="un-logo" :src="logo" alt=""><span v-else class="un-dot" :style="`background:${def.color}`"></span>{{ def.name }}{{ ev.n ? ` #${ev.n}` : '' }} {{ s.year }}</h3>
  <p v-if="!ev.played" class="step-note">Se juega el {{ fmtDay(s.year, ev.day) }}. Es una competición externa: no puedes poner jornadas ese día.</p>
  <div v-else-if="ev.battles" class="tb-list">
    <div v-for="t in batallas" :key="t.id" class="tb-row">
      <div class="tb-faces"><Retrato etiqueta="span" :class="['tb-face', t.a.clase]" :de="t.a.quien" /><Retrato etiqueta="span" :class="['tb-face', t.b.clase]" :de="t.b.quien" /></div>
      <div class="tb-info"><div class="tb-names"><span :class="t.a.clase">{{ t.a.quien.name }}</span> <i>vs</i> <span :class="t.b.clase">{{ t.b.quien.name }}</span></div><div class="tb-meta">gana {{ t.gana }}</div></div>
      <div class="tb-views">{{ t.visitas }}<small>visitas</small></div>
    </div>
  </div>
  <PodioTorneo v-else titulo="Campeón" :campeon="ev.champion" :subcampeon="ev.runnerUp" :tercero="ev.third ?? null" :participantes="ev.participants" />
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Cerrar</button></div>
</template>
