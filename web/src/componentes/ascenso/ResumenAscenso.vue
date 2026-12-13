<script setup lang="ts">
import { ascOf, ascRanking } from '../../juego/competiciones/ascenso.js'
import { ldef, natKeys } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { showAscRanking } from './ventanas'
import type { Temporada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'

/** Quién va camino de ascender a cada liga. */
function porUnder(s: Temporada, clave: string): string {
  const { fu, fuDate } = s.leagues[clave]!
  if (fu?.played) return `🏆 ${fname(fu.champion)}`
  return fuDate != null ? `FMS Under el ${fmtDay(s.year, fuDate)}` : 'Sin fecha'
}

function porRanking(s: Temporada, clave: string): string {
  const primero = (ascRanking(s, clave) as { id: string; pts: number }[])[0]
  return primero ? `${fname(primero.id)} · ${primero.pts.toLocaleString('es-ES')} pts` : '—'
}

const v = useJuego(() => {
  const s = temporada()
  const { mode, vom } = ascOf(s)
  const under = mode === 'under'
  return {
    activo: mode !== 'off',
    titulo: `⬆️ ${under ? 'FMS Under' : 'Ranking de ascenso'}`,
    boton: `Ver ${under ? 'resultados' : 'ranking'}`,
    vidaOMuerte: !!vom,
    filas: mode === 'off' ? [] : (natKeys(s) as string[]).map((k) => ({ clave: k, corto: ldef(k)!.short, quien: under ? porUnder(s, k) : porRanking(s, k) })),
  }
})
</script>

<template>
  <div v-if="v.activo" class="spk-box asc-box">
    <div class="spk-head"><h3><Texto :t="v.titulo" /><template v-if="v.vidaOMuerte">{{ ' ' }}<span class="tag-mini po-tag"><Texto t="⚔️ Vida o muerte" /></span></template></h3><span class="top-spacer"></span><button class="btn small" @click="showAscRanking()">{{ v.boton }}</button></div>
    <div class="asc-list">
      <div v-for="f in v.filas" :key="f.clave" class="asc-row"><LogoLiga :clave="f.clave" :tam="18" /> <b>{{ f.corto }}</b> <span>· <Texto :t="f.quien" /></span></div>
    </div>
  </div>
</template>
