<script setup lang="ts">
import { cancelExhib } from '../../juego/eventos/exhibiciones.js'
import { money } from '../../juego/nucleo/fechas.js'
import { fname } from '../../juego/nucleo/estado.js'
import { fmtViews, fpt, ptbOf } from '../../juego/simulacion/batallas-fms.js'
import type { Batalla, Temporada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import DuelistasExhibicion from './DuelistasExhibicion.vue'
import ElegirExhibicion from './ElegirExhibicion.vue'

/** La exhibición de una jornada: su resultado, la que hay preparada o el formulario para organizarla. */
const props = defineProps<{ clave: string; j: number }>()

function resultadoDe(m: Batalla | undefined) {
  if (!m?.result || !m.b) return null
  const [a, b] = ptbOf(m) as [number, number]
  const visitas = m.views ? ` · ▶ ${fmtViews(m.views)}` : ''
  return { a: m.a, b: m.b, texto: `Gana ${fname(m.result.winner)}${m.result.tiebreak ? ' en réplica' : ''} · PTB ${fpt(a)}–${fpt(b)}${visitas}` }
}

function esLaProxima(s: Temporada): boolean {
  const L = s.leagues[props.clave]!
  return s.phase === 'live' && !L.finished && props.j === L.played
}

const v = useJuego(() => {
  const s = temporada()
  const ex = s.leagues[props.clave]!.exhib?.[props.j]
  const jugada = resultadoDe(ex?.m)
  const proxima = !jugada && esLaProxima(s)
  return {
    jugada,
    preparada: proxima && ex ? { a: ex.a, b: ex.b, coste: money(ex.cost) } : null,
    porOrganizar: proxima && !ex,
  }
})
</script>

<template>
  <div v-if="v.jugada" class="ex-box done">
    <div class="ex-h"><Texto t="🎤 Exhibición" /></div>
    <DuelistasExhibicion :a="v.jugada.a" :b="v.jugada.b" />
    <div class="step-note"><Texto :t="v.jugada.texto" /></div>
  </div>
  <div v-else-if="v.preparada" class="ex-box">
    <div class="ex-h"><Texto t="🎤 Exhibición en esta jornada" /></div>
    <DuelistasExhibicion :a="v.preparada.a" :b="v.preparada.b" />
    <div class="step-note">Coste {{ v.preparada.coste }} · la jornada tendrá 6 batallas. A los 7 días la comunidad dirá si los quiere en la FMS.</div>
    <button class="btn small danger" style="margin-top:8px" @click="cancelExhib(clave)">Cancelar (se devuelve el dinero)</button>
  </div>
  <ElegirExhibicion v-else-if="v.porOrganizar" :clave="clave" />
</template>
