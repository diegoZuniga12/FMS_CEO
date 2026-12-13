<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { fpt } from '../../juego/simulacion/batallas-fms.js'
import { venueName } from '../../juego/simulacion/sedes.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { Batalla, Liga } from '../../tipos'
import { estado, freestyler, temporadaNum, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import BatallaJornada from '../cruces/BatallaJornada.vue'
import SelectorJornadas from '../liga/SelectorJornadas.vue'
import Panel from '../mundo/Panel.vue'

/** Las jornadas de una liga terminada, con casillas para cambiar de una a otra. */
const props = defineProps<{ num: number; clave: string }>()

const claveUi = (): string => `hj_${props.num}_${props.clave}`

function titulo(L: Liga, j: number, year: number): string {
  const ciudad: string = venueName(L, j)
  const pais = isWS(props.clave) ? L.wsSede?.[j] : undefined
  return [`Jornada ${j + 1}`, ...(ciudad ? [`FMS ${ciudad}`] : []), fmtDay(year, L.dates[j]), ...(pais ? [pais] : [])].join(' · ')
}

function exhibiciones(L: Liga, j: number): Batalla[] {
  return [L.exhib?.[j], L.fexhib?.[j]].flatMap((x) => (x?.a && x.b ? [x.m ?? { id: '', a: x.a, b: x.b, result: null }] : []))
}

const v = useJuego(() => {
  const s = temporadaNum(props.num)
  const L = s.leagues[props.clave]!
  const ultima = L.rounds.length - 1
  const j = Math.max(0, Math.min(ultima, estado().ui[claveUi()] ?? 0))
  const mvp = L.mvps?.[j]
  return {
    j, ultima,
    titulo: titulo(L, j, s.year),
    batallas: [...(L.rounds[j] ?? [])],
    exhibiciones: exhibiciones(L, j),
    mvp: mvp && { quien: freestyler(mvp.id)?.name ?? '—', puntos: fpt(mvp.pts) },
  }
})

function ver(j: number): void {
  estado().ui[claveUi()] = j
  render()
}
</script>

<template>
  <Panel titulo="Jornadas">
  <template #lado><SelectorJornadas :total="v.ultima + 1" :jugadas="v.ultima + 1" :vista="v.j" @ver="ver" /></template>
  <p class="jornada-titulo">{{ v.titulo }}</p>
  <div class="matches-grid"><BatallaJornada v-for="(m, i) in v.batallas" :key="i" :batalla="m" cerrada /></div>
  <div v-for="(m, i) in v.exhibiciones" :key="i" class="ex-box done"><div class="ex-h"><Texto t="🎤 Exhibición" /></div><BatallaJornada :batalla="m" cerrada /></div>
  <div v-if="v.mvp" class="jornada-foot"><span><Texto t="⭐ MVP: " /><b>{{ v.mvp.quien }}</b> · {{ v.mvp.puntos }} pts</span></div>
  </Panel>
</template>
