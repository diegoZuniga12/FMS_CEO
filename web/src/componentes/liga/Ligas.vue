<script setup lang="ts">
import { WS } from '../../juego/datos/constantes.js'
import { temporada } from '../../vue/juego'
import { useMundo } from '../../vue/mundo'
import { estadosElite } from './elite'
import TarjetaElite from './TarjetaElite.vue'
import TarjetaLiga from './TarjetaLiga.vue'

const v = useMundo((c) => { const s = temporada(); return { year: s.year, claves: s.activeKeys.filter((k) => k !== WS.key), elite: estadosElite(c, s) } })
</script>

<template>
  <div class="detail-head"><h1>Ligas {{ v.year }}</h1></div>
  <div class="elite-fila"><TarjetaElite v-for="e in v.elite" :key="e.puerta.clave" :e="e" /></div>
  <div class="section-title"><h2>Ligas nacionales</h2></div>
  <div v-if="v.claves.length" class="league-toggle-grid" style="grid-template-columns:repeat(auto-fill,minmax(250px,1fr));"><TarjetaLiga v-for="k in v.claves" :key="k" :clave="k" /></div>
  <div v-else class="empty-state"><span class="big">Sin ligas activas</span>Actívalas en Inicio.</div>
</template>
