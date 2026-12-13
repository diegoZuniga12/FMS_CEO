<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { nJ } from '../../juego/simulacion/ligas.js'
import { venueName } from '../../juego/simulacion/sedes.js'
import type { Liga } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import BatallaJornada from '../cruces/BatallaJornada.vue'
import CruceOculto from '../cruces/CruceOculto.vue'
import Exhibicion from '../exhibicion/Exhibicion.vue'
import Panel from '../mundo/Panel.vue'
import { jornadaVista, verJornada } from './jornadas'
import SelectorJornadas from './SelectorJornadas.vue'

/** Los cruces o resultados de una jornada, con casillas para cambiar de jornada. */
const props = defineProps<{ clave: string }>()

function estadoDe(L: Liga, j: number): { clase: string; texto: string } | null {
  if (j < L.played) return { clase: 'jdone', texto: 'Jugada' }
  if (!L.manual) return null
  return L.confirmed?.[j] ? { clase: 'jdone', texto: 'Elegida' } : { clase: 'jprov', texto: 'Provisional' }
}

function titulo(L: Liga, j: number, year: number): string {
  const ciudad: string = venueName(L, j)
  const pais = isWS(props.clave) ? L.wsSede?.[j] : undefined
  return [`Jornada ${j + 1}`, ...(ciudad ? [`FMS ${ciudad}`] : []), fmtDay(year, L.dates[j]), ...(pais ? [pais] : [])].join(' · ')
}

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const j = jornadaVista(L, props.clave)
  return {
    j,
    total: nJ(props.clave) as number,
    jugadas: L.played,
    titulo: titulo(L, j, s.year),
    estado: estadoDe(L, j),
    sinDecidir: j >= L.played && !L.confirmed?.[j] && !L.pv?.[j],
    batallas: L.rounds[j] ?? [],
  }
})
</script>

<template>
  <Panel titulo="Jornadas">
  <template #lado><SelectorJornadas :total="v.total" :jugadas="v.jugadas" :vista="v.j" @ver="(j) => verJornada(clave, j)" /></template>
  <p class="jornada-titulo">{{ v.titulo }} <span v-if="v.estado" :class="v.estado.clase">{{ v.estado.texto }}</span><span v-if="v.sinDecidir">Cruces sin decidir</span></p>
  <div :class="['matches-grid', { muchas: v.batallas.length > 6 }]">
    <template v-for="m in v.batallas" :key="m.id"><CruceOculto v-if="v.sinDecidir" /><BatallaJornada v-else :batalla="m" /></template>
  </div>
  <Exhibicion :clave="clave" :j="v.j" />
  <slot></slot>
  </Panel>
</template>
