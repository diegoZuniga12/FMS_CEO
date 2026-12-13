<script setup lang="ts">
import { fmtViews } from '../../juego/simulacion/batallas-fms.js'
import { seasonTopBattles } from '../../juego/simulacion/estadisticas.js'
import type { Batalla } from '../../tipos'
import { freestyler, temporadaNum, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'

const props = defineProps<{ num: number }>()

const MOSTRADAS = 10

const batallas = useJuego(() => {
  const top = seasonTopBattles(temporadaNum(props.num), MOSTRADAS) as { m: Batalla; logo: string; comp: string }[]
  return top.map(({ m, logo, comp }) => {
    const { winner, tiebreak } = m.result!
    const ganaA = winner === m.a
    const resultado = m.lb || (tiebreak ? 'Réplica' : '')
    return {
      logo,
      a: { quien: freestyler(m.a), clase: { w: ganaA } },
      b: { quien: freestyler(m.b!), clase: { w: !ganaA } },
      detalle: [comp, `gana ${freestyler(winner).name}`, ...(resultado ? [resultado] : [])].join(' · '),
      visitas: fmtViews(m.views),
    }
  })
})
</script>

<template>
  <template v-if="batallas.length">
    <div class="section-title" style="margin-top:18px"><h2 style="font-size:22px">Top 10 batallas más vistas</h2></div>
    <div class="tb-list">
      <div v-for="(t, i) in batallas" :key="i" class="tb-row">
        <span class="tb-pos">{{ i + 1 }}</span><img class="tb-logo" :src="t.logo" alt="">
        <div class="tb-faces"><Retrato etiqueta="span" :class="['tb-face', t.a.clase]" :de="t.a.quien" /><Retrato etiqueta="span" :class="['tb-face', t.b.clase]" :de="t.b.quien" /></div>
        <div class="tb-info"><div class="tb-names"><span :class="t.a.clase">{{ t.a.quien.name }}</span> <i>vs</i> <span :class="t.b.clase">{{ t.b.quien.name }}</span></div><div class="tb-meta">{{ t.detalle }}</div></div>
        <div class="tb-views">{{ t.visitas }}<small>visitas</small></div>
      </div>
    </div>
  </template>
  <p v-else class="step-note">Sin batallas.</p>
</template>
