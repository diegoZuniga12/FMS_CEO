<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { fpt } from '../../juego/simulacion/batallas-fms.js'
import { computeStandings } from '../../juego/simulacion/ligas.js'
import type { Liga, Puesto } from '../../tipos'
import { freestyler, temporadaNum, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'
import Panel from '../mundo/Panel.vue'
import { showFreestyler } from '../freestylers/ficha'
import { DESCIENDEN, vaAPlayOff } from '../liga/puestos'

const props = defineProps<{ num: number; clave: string }>()

/** En el orden en que quedó cerrada la liga. */
function ordenFinal(L: Liga): Puesto[] {
  const puestos = computeStandings(L) as Puesto[]
  const final = L.finalStandings ?? []
  return final.length === puestos.length ? [...puestos].sort((a, b) => final.indexOf(a.id) - final.indexOf(b.id)) : puestos
}

const filas = useJuego(() => {
  const s = temporadaNum(props.num)
  const L = s.leagues[props.clave]!
  const conDescenso = !isWS(props.clave) && L.finished
  const puestos = ordenFinal(L)
  return puestos.map((p, i) => ({
    ...p,
    quien: freestyler(p.id),
    ptb: p.ptb ? fpt(p.ptb) : '—',
    descendio: conDescenso && i >= puestos.length - DESCIENDEN,
    playOff: conDescenso && !!s.asc?.vom && vaAPlayOff(i, puestos.length),
  }))
})
</script>

<template>
  <Panel titulo="Clasificación final">
  <div style="overflow-x:auto;">
    <table class="standings">
      <thead><tr><th>#</th><th>Freestyler</th><th class="num">PJ</th><th class="num">V</th><th class="num">VR</th><th class="num">DR</th><th class="num">D</th><th class="num">PTB</th><th class="num">PTS</th></tr></thead>
      <tbody>
        <tr v-for="(f, i) in filas" :key="f.id" :class="{ q: i === 0, rel: f.descendio, pot: f.playOff }">
          <td class="pos">{{ i + 1 }}</td>
          <td><span style="display:inline-flex;align-items:center;gap:8px;cursor:pointer" @click="showFreestyler(f.id)"><Avatar v-if="f.quien" :de="f.quien" :tam="24" /> {{ f.quien?.name ?? '—' }}</span><Texto v-if="i === 0" t=" 🏆" /><span v-if="f.descendio" class="tag-mini dem bad">Descendió</span><span v-if="f.playOff" class="tag-mini po-tag"><Texto t="⚔️ Play Off" /></span></td>
          <td class="num">{{ f.pj }}</td><td class="num">{{ f.v }}</td><td class="num">{{ f.vr }}</td><td class="num">{{ f.dr }}</td><td class="num">{{ f.d }}</td><td class="num ptb">{{ f.ptb }}</td><td class="pts num">{{ f.pts }}</td>
        </tr>
      </tbody>
    </table>
  </div>
  </Panel>
</template>
