<script setup lang="ts">
import { ascOf } from '../../juego/competiciones/ascenso.js'
import { isWS, natKeys } from '../../juego/datos/constantes.js'
import { fpt } from '../../juego/simulacion/batallas-fms.js'
import { computeStandings, intlSlotsPerLeague, isWSF } from '../../juego/simulacion/ligas.js'
import { showFreestyler } from '../freestylers/ficha'
import type { Liga, Puesto } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'
import Panel from '../mundo/Panel.vue'
import { DESCIENDEN, vaAPlayOff } from './puestos'

const props = defineProps<{ clave: string }>()

const COLUMNAS = [['PJ', 'Jugadas'], ['V', 'Victorias'], ['VR', 'Victorias en réplica'], ['DR', 'Derrotas en réplica'], ['D', 'Derrotas'], ['PTB', 'Puntos de batalla'], ['Pts', 'Puntos']] as const

const esWs = isWS(props.clave)

const nota = `Victoria 3 · Victoria en réplica 2 · Derrota en réplica 1 · Derrota 0 · Empate a puntos: enfrentamiento directo (si empatan dos y ya se han enfrentado) y si no, PTB${isWSF(props.clave) ? ' · Contra un extraplayer se puntúa igual (en réplica, 2 o 1)' : ''}`

function aplazadas(L: Liga, id: string): string | null {
  const n = L.rounds.flat().filter((m) => m.postponed && !m.result && (m.a === id || m.b === id)).length
  return n ? `⏳ ${n} batalla${n > 1 ? 's' : ''} pendiente${n > 1 ? 's' : ''}` : null
}

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const alInternacional: number = s.intlEnabled && !esWs ? intlSlotsPerLeague(natKeys(s).length) : 0
  const vidaOMuerte = !esWs && ascOf(s).vom
  const puestos = computeStandings(L) as Puesto[]
  return {
    alInternacional,
    empezada: L.played > 0,
    filas: puestos.map((p, i) => ({
      ...p,
      puesto: i + 1,
      quien: freestyler(p.id),
      ptb: fpt(p.ptb),
      clasifica: i < alInternacional,
      desciende: !esWs && i >= puestos.length - DESCIENDEN,
      playOff: vidaOMuerte && vaAPlayOff(i, puestos.length),
      aplazadas: aplazadas(L, p.id),
    })),
  }
})
</script>

<template>
  <Panel titulo="Clasificación" :nota="v.alInternacional ? `Los ${v.alInternacional} primeros van al Internacional` : ''">
  <div class="st-caja">
    <table class="standings">
      <thead><tr><th title="Puesto">#</th><th>Freestyler</th><th v-for="[corto, largo] in COLUMNAS" :key="corto" class="num" :title="largo">{{ corto }}</th></tr></thead>
      <tbody>
        <tr v-for="f in v.filas" :key="f.id" :class="{ q: f.clasifica, rel: f.desciende, pot: f.playOff }">
          <td class="pos">{{ f.puesto }}</td>
          <td><button type="button" class="st-quien" @click="showFreestyler(f.id)"><Avatar :de="f.quien" :tam="24" />{{ f.quien?.name ?? '—' }}</button><span v-if="f.clasifica" class="qbadge" title="Se clasifica al Internacional">INTL</span><span v-if="f.aplazadas" class="tag-mini pend"><Texto :t="f.aplazadas" /></span><span v-if="f.desciende && v.empezada" class="tag-mini baja">Descenso</span><span v-if="f.playOff && v.empezada" class="tag-mini po-tag"><Texto t="⚔️ Play Off" /></span></td>
          <td class="num">{{ f.pj }}</td><td class="num">{{ f.v }}</td><td class="num">{{ f.vr }}</td><td class="num">{{ f.dr }}</td><td class="num">{{ f.d }}</td><td class="num ptb">{{ f.ptb }}</td><td class="pts num">{{ f.pts }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="step-note st-nota">{{ nota }}</p>
  </Panel>
</template>
