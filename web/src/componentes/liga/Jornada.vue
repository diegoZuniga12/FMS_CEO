<script setup lang="ts">
import { wsUnconfirm } from '../../juego/competiciones/world-series.js'
import { isWS } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { unconfirmRound } from '../../juego/simulacion/cruces-a-mano.js'
import { isWSF, nJ } from '../../juego/simulacion/ligas.js'
import { venueName } from '../../juego/simulacion/sedes.js'
import type { Liga } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import BatallaJornada from '../cruces/BatallaJornada.vue'
import CruceOculto from '../cruces/CruceOculto.vue'
import CrucesLiga from '../cruces/CrucesLiga.vue'
import CrucesWorldSeries from '../cruces/CrucesWorldSeries.vue'
import BotonExhibicion from '../exhibicion/BotonExhibicion.vue'
import ExhibicionJugada from '../exhibicion/ExhibicionJugada.vue'
import ExhibicionObligada from '../exhibicion/ExhibicionObligada.vue'
import Panel from '../mundo/Panel.vue'
import { faltaElegir, jornadaVista } from './jornada-vista'
import { verJornada } from './jornadas'
import SelectorJornadas from './SelectorJornadas.vue'

/** Una jornada: se eligen sus cruces, se ven los que hay puestos o cómo acabaron. Las casillas cambian de jornada. */
const props = defineProps<{ clave: string }>()

function estadoDe(L: Liga, j: number): { clase: string; texto: string } | null {
  if (j < L.played) return { clase: 'jdone', texto: 'Jugada' }
  if (!L.manual) return null
  if (L.confirmed?.[j]) return { clase: 'jdone', texto: 'Cruces elegidos' }
  return { clase: 'jprov', texto: j === L.played ? 'Elige los cruces' : 'Cruces sin decidir' }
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
  const falta = faltaElegir(L)
  const sinDecidir = j >= L.played && !L.confirmed?.[j] && !L.pv?.[j]
  return {
    j, sinDecidir,
    total: nJ(props.clave) as number,
    jugadas: L.played,
    titulo: titulo(L, j, s.year),
    estado: estadoDe(L, j) ?? (sinDecidir ? { clase: '', texto: 'Cruces sin decidir' } : null),
    eligiendo: falta && j === L.played,
    /** Se mira otra jornada y la próxima sigue sin cruces. */
    pendiente: falta && j !== L.played ? L.played : null,
    cambiable: !!L.manual && !L.finished && j === L.played && !!L.confirmed?.[j],
    formatoWs: isWSF(props.clave) as boolean,
    batallas: L.rounds[j] ?? [],
  }
})

const cambiar = (): void => (v.value.formatoWs ? wsUnconfirm(props.clave) : unconfirmRound(props.clave))
</script>

<template>
  <Panel titulo="Jornadas">
    <template #lado><SelectorJornadas :total="v.total" :jugadas="v.jugadas" :vista="v.j" @ver="(j) => verJornada(clave, j)" /></template>
    <p class="jornada-titulo">{{ v.titulo }} <span v-if="v.estado" :class="v.estado.clase">{{ v.estado.texto }}</span><button v-if="v.pendiente != null" type="button" class="jornada-falta" @click="verJornada(clave, v.pendiente)">Elegir cruces de la J{{ v.pendiente + 1 }}</button></p>
    <component :is="v.formatoWs ? CrucesWorldSeries : CrucesLiga" v-if="v.eligiendo" :clave="clave"><BotonExhibicion :clave="clave" :j="v.j" /></component>
    <template v-else>
      <div :class="['matches-grid', { muchas: v.batallas.length > 6 }]">
        <template v-for="m in v.batallas" :key="m.id"><CruceOculto v-if="v.sinDecidir" /><BatallaJornada v-else :batalla="m" /></template>
      </div>
      <ExhibicionJugada :clave="clave" :j="v.j" />
      <ExhibicionObligada :clave="clave" />
      <slot></slot>
      <div class="cruces-pie"><button v-if="v.cambiable" class="btn small" @click="cambiar">Cambiar cruces</button><BotonExhibicion :clave="clave" :j="v.j" con-nombres /></div>
    </template>
  </Panel>
</template>
