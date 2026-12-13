<script setup lang="ts">
import { EXTRA_IMG } from '../juego/datos/imagenes.js'
import { fmtDay } from '../juego/nucleo/fechas.js'
import { dineroCorto } from '../vue/dinero'
import { isSandbox } from '../juego/nucleo/partida.js'
import { openSettings } from './ajustes/ventanas'
import { goto } from '../pantallas/nucleo/interfaz.js'
import { isPC } from '../pantallas/pc.js'
import Carril from './navegacion/Carril.vue'
import { gruposDe, seccionDe } from './navegacion/secciones'
import { animatedAdvance } from './shows/avance/avance'
import { estado, temporada, useJuego } from '../vue/juego'
import type { Temporada } from '../tipos'

const logo = (EXTRA_IMG as Record<string, string>).gamelogo

function fecha(s: Temporada): string {
  if (s.phase === 'pre') return `Pretemporada ${s.year}`
  return s.phase === 'done' ? `Temporada ${s.year} cerrada` : `${fmtDay(s.year, s.day)} ${s.year}`
}

/** En PC, con una partida abierta, se navega por el carril de la izquierda. */
const conCarril = useJuego(() => !!estado().company && isPC())

const v = useJuego(() => {
  const { company, view } = estado()
  if (!company) return null
  const s = temporada()
  return {
    activa: seccionDe(view.name),
    pestanas: gruposDe(s).flatMap((g) => g.secciones),
    fecha: fecha(s),
    dinero: isSandbox() ? '∞' : dineroCorto(company.money),
    enNegativo: company.money < 0,
    jugando: s.phase === 'live',
  }
})
</script>

<template>
  <Carril v-if="conCarril" />
  <div v-else class="topbar">
    <div class="brand"><img v-if="logo" class="mark mark-img" :src="logo" alt="FMS CEO"><div v-else class="mark">F</div><div class="name">FMS <span>CEO</span></div></div>
    <div v-if="v" class="navtabs">
      <button v-for="{ clave, nombre } in v.pestanas" :key="clave" :class="['navtab', { active: v.activa === clave }]" @click="goto(clave)">{{ nombre }}</button>
    </div>
    <div class="top-spacer"></div>
    <button class="btn small gear-btn" title="Ajustes" aria-label="Ajustes" @click="openSettings()">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M19.14 12.94a7.07 7.07 0 0 0 .05-.94 7.07 7.07 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.61.22L2.7 8.48a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.61.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.42.49.42h3.8c.24 0 .45-.18.49-.42l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.48 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z" /></svg>
    </button>
    <div v-if="v" class="date-pill">{{ v.fecha }} &nbsp;<span :class="['m', { neg: v.enNegativo }]">{{ v.dinero }}</span></div>
    <div v-if="v?.jugando" class="time-controls"><button class="btn small primary" @click="animatedAdvance('event')">Próxima fecha</button></div>
  </div>
</template>
