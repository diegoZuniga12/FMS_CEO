<script setup lang="ts">
import { fname } from '../../juego/nucleo/estado.js'
import { fpt, ptbOf } from '../../juego/simulacion/batallas-fms.js'
import type { ExhibicionObligada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import { jornadaVista } from '../liga/jornadas'
import DuelistasExhibicion from './DuelistasExhibicion.vue'

const props = defineProps<{ clave: string }>()

function textoDe({ m, missing }: ExhibicionObligada): string {
  if (!m?.result) return `Sustituye a la batalla aplazada de ${fname(missing)}`
  const [a, b] = ptbOf(m) as [number, number]
  return `Gana ${fname(m.result.winner)} · PTB ${fpt(a)}–${fpt(b)}`
}

const v = useJuego(() => {
  const L = temporada().leagues[props.clave]!
  const ex = L.fexhib?.[jornadaVista(L, props.clave)]
  return ex ? { a: ex.a, b: ex.b, texto: textoDe(ex) } : null
})
</script>

<template>
  <div v-if="v" class="ex-box done">
    <div class="ex-h"><Texto t="🎤 Exhibición obligada" /></div>
    <DuelistasExhibicion :a="v.a" :b="v.b" />
    <div class="step-note">{{ v.texto }}</div>
  </div>
</template>
