<script setup lang="ts">
import { fname } from '../../../juego/nucleo/estado.js'
import { fpt } from '../../../juego/simulacion/batallas-fms.js'
import { jdList } from '../../../juego/staff/jurados.js'
import type { Batalla } from '../../../tipos'
import { temporada } from '../../../vue/juego'
import { JUECES, type Marcador, type RondaPuntuada } from './datos'

/** Las notas de los cinco jueces, que se van rellenando. */
const props = defineProps<{
  clave: string
  batalla: Batalla
  rondas: RondaPuntuada[]
  totales: Marcador['totales']
  ronda: number
  marcada: number | null
  /** Cuántos jueces han puntuado ya la ronda y cuántos han votado. */
  notas: number
  votos: number
}>()

const NO_CUENTA = 'No cuenta para el PTB (nota más alta o más baja)'

const jurado = jdList(temporada(), props.clave) as (string | undefined)[]
const { a, b, d } = props.batalla
const elegido = [...d!.v].map((v) => (v === 'R' ? null : (fname(v === 'A' ? a : b) as string)))

const puntuada = (r: number, j: number): boolean => r < props.ronda || (r === props.ronda && j < props.notas)
const aviso = (cuenta: boolean): string | undefined => (cuenta ? undefined : NO_CUENTA)
</script>

<template>
  <div class="fm-table-wrap">
    <table class="fm-judges">
      <thead><tr><th>Ronda</th><th v-for="j in JUECES" :key="j" :title="jurado[j] || `Juez ${j + 1}`"><span class="jd-th">{{ jurado[j] || `J${j + 1}` }}</span></th></tr></thead>
      <tbody>
        <tr v-for="(r, i) in rondas" :key="i" :class="{ now: marcada === i }">
          <td class="fm-rn">{{ r.nombre }}<template v-if="r.maximo">{{ ' ' }}<small>/{{ r.maximo }}</small></template></td>
          <td v-for="([x, y], j) in r.notas" :key="j" :class="{ pop: puntuada(i, j) }"><template v-if="puntuada(i, j)"><span :class="{ hi: x > y }">{{ fpt(x) }}</span><i>-</i><span :class="{ hi: y > x }">{{ fpt(y) }}</span></template></td>
        </tr>
        <tr class="fm-tot">
          <td class="fm-rn">Total</td>
          <td v-for="j in JUECES" :key="j"><template v-for="t in totales.slice(j, j + 1)" :key="j"><span :class="{ hi: t.nota[0] > t.nota[1], nc: !t.cuenta[0] }" :title="aviso(t.cuenta[0])">{{ fpt(t.nota[0]) }}</span><i>-</i><span :class="{ hi: t.nota[1] > t.nota[0], nc: !t.cuenta[1] }" :title="aviso(t.cuenta[1])">{{ fpt(t.nota[1]) }}</span></template></td>
        </tr>
        <tr class="fm-votes">
          <td class="fm-rn">Voto</td>
          <td v-for="j in JUECES" :key="j" :class="{ pop: j < votos }"><span v-if="j < votos" :class="elegido[j] ? 'fm-vw' : 'fm-vr'">{{ elegido[j] ?? 'Réplica' }}</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
