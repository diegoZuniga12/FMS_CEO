<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { computeStandings, lgSize, nJ } from '../../juego/simulacion/ligas.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import type { Liga, Temporada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import BarraHype from '../comunes/BarraHype.vue'
import LogoLiga from '../comunes/LogoLiga.vue'

const props = defineProps<{ clave: string }>()

const nombre = ldef(props.clave)!.name

function enPretemporada(s: Temporada, L: Liga) {
  const plazas: number = lgSize(props.clave, s)
  const fichados = L.competitors.length
  return { estado: fichados === plazas ? 'done' : 'pending', texto: `${fichados}/${plazas}`, marcha: null }
}

function enJuego(s: Temporada, L: Liga) {
  const primero = computeStandings(L)[0]
  const proxima = L.finished ? null : L.dates[L.played]
  return {
    estado: L.finished ? 'done' : 'live',
    texto: L.finished ? 'Finalizada' : `J${L.played}/${nJ(props.clave)}`,
    marcha: {
      hype: L.hype,
      puesto: L.finished ? 'Campeón' : 'Líder',
      primero: primero?.pj ? fname(primero.id) : '—',
      proxima: proxima == null ? '' : `Próxima ${fmtDay(s.year, proxima)}`,
    },
  }
}

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  return s.phase === 'pre' ? enPretemporada(s, L) : enJuego(s, L)
})
</script>

<template>
  <div class="step" style="cursor:pointer" @click="goto('league', { key: clave })">
    <div style="display:flex; align-items:center; gap:8px; font-weight:700;"><LogoLiga :clave="clave" /> {{ nombre }}<span class="top-spacer"></span><span :class="['status', v.estado]">{{ v.texto }}</span></div>
    <template v-if="v.marcha">
      <BarraHype :hype="v.marcha.hype" />
      <div class="hype-row" style="justify-content:space-between;"><span>{{ v.marcha.puesto }}: <b style="text-align:left">{{ v.marcha.primero }}</b></span><span>{{ v.marcha.proxima }}</span></div>
    </template>
  </div>
</template>
