<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import { openImportPicker, toMenu } from '../../pantallas/menu.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { exportGame, resetGame } from '../../pantallas/nucleo/partida.js'
import type { Temporada } from '../../tipos'
import { estado, useJuego } from '../../vue/juego'
import Estrellas from '../comunes/Estrellas.vue'
import Panel from '../mundo/Panel.vue'

function campeones({ activeKeys, leagues, intl }: Temporada): string {
  const ligas = activeKeys.map((k) => `${ldef(k)!.short}: ${fname(leagues[k]!.finalStandings?.[0])}`)
  return [...ligas, ...(intl.champion ? [`INTL: ${fname(intl.champion)}`] : [])].join(' · ')
}

const v = useJuego(() => {
  const { seasons, ui } = estado()
  return {
    hueco: ui.slot || 1,
    temporadas: seasons.filter((s) => s.phase === 'done').reverse().map((s) => ({ num: s.number, anio: s.year, campeones: campeones(s), estrellas: s.summary?.starsAfter ?? 0 })),
  }
})
</script>

<template>
  <div class="detail-head"><h1>Historial</h1></div>
  <template v-if="v.temporadas.length">
    <div class="hist-list">
      <div v-for="t in v.temporadas" :key="t.num" class="hist-item" @click="goto('hseason', { num: t.num })"><div class="hn">{{ t.anio }}</div><div class="hstat">{{ t.campeones }}</div><Estrellas :n="t.estrellas" /></div>
    </div>
    <p class="step-note" style="margin-top:6px">Toca una temporada para ver sus clasificaciones, todas las jornadas y el balance.</p>
  </template>
  <div v-else class="empty-state"><span class="big">Sin temporadas cerradas</span>Aquí aparecerán los campeones y el balance de cada año.</div>
  <Panel titulo="Partida" class="hist-partida">
  <div style="display:flex; gap:8px; flex-wrap:wrap;">
    <button class="btn" @click="exportGame()">Exportar partida</button>
    <button class="btn" @click="openImportPicker()">Importar partida</button>
    <button class="btn" @click="toMenu()">Menú principal</button>
    <button class="btn danger" @click="resetGame()">Borrar partida</button>
  </div>
  <p class="step-note" style="margin-top:8px;">La partida se guarda sola en el <b>slot {{ v.hueco }}</b>. Exporta para tener copia o pasarla a otro dispositivo.</p>
  </Panel>
</template>
