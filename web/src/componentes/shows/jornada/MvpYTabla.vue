<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ascOf } from '../../../juego/competiciones/ascenso.js'
import { isWS, natKeys } from '../../../juego/datos/constantes.js'
import { fpt } from '../../../juego/simulacion/batallas-fms.js'
import { computeStandings, intlSlotsPerLeague } from '../../../juego/simulacion/ligas.js'
import type { Puesto } from '../../../tipos'
import { useEspera } from '../../../vue/espera'
import { freestyler, temporada } from '../../../vue/juego'
import Avatar from '../../comunes/Avatar.vue'
import Contador from '../../comunes/Contador.vue'
import Retrato from '../../comunes/Retrato.vue'
import { Texto } from '../../comunes/Texto'
import { DESCIENDEN, vaAPlayOff } from '../../liga/puestos'
import { ritmo } from '../espectaculo'
import Escenario from './Escenario.vue'

/** Primero el MVP solo; luego se aparta y entra la clasificación. */
const props = defineProps<{ clave: string; j: number; mvp: { id: string; pts: number } }>()
defineEmits<{ fin: [] }>()

const s = temporada()
const esWs = isWS(props.clave)
const alInternacional: number = s.intlEnabled && !esWs ? intlSlotsPerLeague(natKeys(s).length) : 0
const vidaOMuerte = !esWs && ascOf(s).vom
const puestos = computeStandings(s.leagues[props.clave]!) as Puesto[]
const filas = puestos.map((p, i) => ({
  ...p,
  quien: freestyler(p.id),
  clases: {
    q: i < alInternacional,
    rel: i >= puestos.length - DESCIENDEN,
    pot: vidaOMuerte && vaAPlayOff(i, puestos.length),
    mvp: p.id === props.mvp.id,
  },
  playOff: vidaOMuerte && i === puestos.length - DESCIENDEN - 1,
}))
const mejor = freestyler(props.mvp.id)

const subida = 1200 * ritmo()
const deMedioEnMedio = (n: number): string => fpt(Math.round(n * 2) / 2)

const { esperar } = useEspera()
const conTabla = ref(false)
const lista = ref(false)

onMounted(async () => {
  await esperar(3200 * ritmo())
  conTabla.value = true
  await esperar(900)
  lista.value = true
})
</script>

<template>
  <Escenario>
    <div :class="['fm-mvpwrap', { split: conTabla }]">
      <div class="fm-table-side">
        <div class="fm-lineup-t" style="font-size:24px;text-align:left">Clasificación · tras la J{{ j + 1 }}</div>
        <table class="standings fm-st">
          <thead><tr><th>#</th><th>Freestyler</th><th class="num">PJ</th><th class="num">PTB</th><th class="num">PTS</th></tr></thead>
          <tbody>
            <tr v-for="(f, i) in filas" :key="f.id" :class="f.clases" :style="`--i:${i}`">
              <td class="pos">{{ i + 1 }}</td>
              <td><span style="display:inline-flex;align-items:center;gap:8px"><Avatar :de="f.quien" :tam="22" /> {{ f.quien?.name ?? '—' }}<span v-if="f.clases.mvp" class="mvp-tag">MVP</span><span v-if="f.playOff" class="tag-mini po-tag"><Texto t="⚔️ Play Off" /></span></span></td>
              <td class="num">{{ f.pj }}</td><td class="num ptb">{{ fpt(f.ptb) }}</td><td class="pts num">{{ f.pts }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="fm-mvp"><div class="fm-intro-small">MVP de la jornada</div><Retrato etiqueta="span" class="fm-face xl" :de="mejor" /><div class="fm-mvp-name">{{ mejor.name }}</div><div class="fm-mvp-pts"><b><Contador :hasta="mvp.pts" :ms="subida" :formato="deMedioEnMedio" /></b> puntos</div></div>
    </div>
    <template #botones><button v-if="lista" id="fmNext" class="btn primary" @click="$emit('fin')">Continuar ›</button></template>
  </Escenario>
</template>
