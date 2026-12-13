<script setup lang="ts">
import { ascOf, ascRanking } from '../../juego/competiciones/ascenso.js'
import { isWS, ldef } from '../../juego/datos/constantes.js'
import type { Temporada } from '../../tipos'
import { freestyler, temporadaNum, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'

/** Quién sube a cada liga: la FMS Under que se jugó o el ranking de puntos. */
const props = defineProps<{ num: number; breve?: boolean }>()

interface Fila { id: string; puesto: string; nota: string; primero: boolean }

function filasUnder(s: Temporada, clave: string): Fila[] {
  const { fu } = s.leagues[clave]!
  if (!fu?.played) return []
  const semis = (fu.bracket?.rounds.at(-2) ?? []).flatMap((m) => m.result?.loser ?? [])
  return [
    { id: fu.champion, puesto: '🏆', nota: 'Campeón', primero: true },
    ...(fu.runnerUp ? [{ id: fu.runnerUp, puesto: '2', nota: 'Finalista', primero: false }] : []),
    ...semis.map((id) => ({ id, puesto: '3', nota: 'Semifinal', primero: false })),
  ]
}

function filasRanking(s: Temporada, clave: string): Fila[] {
  const ranking = ascRanking(s, clave) as { id: string; pts: number }[]
  return ranking.slice(0, props.breve ? 5 : 8).map(({ id, pts }, i) => ({
    id, puesto: String(i + 1), nota: `${pts.toLocaleString('es-ES')} pts${i === 0 ? ' · sube' : ''}`, primero: i === 0,
  }))
}

const v = useJuego(() => {
  const s = temporadaNum(props.num)
  const modo = ascOf(s).mode as string
  const filas = modo === 'under' ? filasUnder : filasRanking
  return {
    sinAscenso: modo === 'off',
    vacio: modo === 'under' ? 'No se jugó.' : 'Nadie sumó puntos.',
    ligas: s.activeKeys.filter((k) => !isWS(k) && s.leagues[k]).map((clave) => ({
      clave, nombre: ldef(clave)!.name, filas: filas(s, clave).map((f) => ({ ...f, quien: freestyler(f.id) })),
    })),
  }
})
</script>

<template>
  <p v-if="v.sinAscenso" class="step-note">Esta temporada no había ascenso.</p>
  <div v-else class="asr-grid">
    <div v-for="l in v.ligas" :key="l.clave" class="asr-box">
      <div class="asr-h"><LogoLiga :clave="l.clave" :tam="18" /> <b>{{ l.nombre }}</b></div>
      <div v-for="f in l.filas" :key="f.id" :class="['asr-row', { top: f.primero }]"><span class="asr-pos"><Texto :t="f.puesto" /></span><Avatar :de="f.quien" :tam="24" /><component :is="f.primero ? 'b' : 'span'">{{ f.quien?.name ?? '—' }}</component><small>{{ f.nota }}</small></div>
      <p v-if="!l.filas.length" class="step-note">{{ v.vacio }}</p>
    </div>
  </div>
</template>
