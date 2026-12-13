<script setup lang="ts">
import { ref } from 'vue'
import { fmtViews } from '../../juego/simulacion/batallas-fms.js'
import { seasonAllFreestylerViews, seasonFMSViews } from '../../juego/simulacion/estadisticas.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import FilaFreestyler from './FilaFreestyler.vue'
import { logoFms, type VisitasFreestyler } from './visitas'

/** Visitas de toda la temporada, por FMS y por competidor. */
const props = defineProps<{ num: number }>()

interface VisitasFms { key: string; name: string; views: number; n: number }

const porCompetidor = ref(false)

const porciento = (parte: number, total: number): number => (total ? Math.round((parte / total) * 100) : 0)

const v = useJuego(() => {
  const s = temporadaNum(props.num)
  const fms = seasonFMSViews(s) as VisitasFms[]
  const total = fms.reduce((n, f) => n + f.views, 0)
  const maximo = Math.max(...fms.map((f) => f.views))
  return {
    total: fmtViews(total),
    competidores: seasonAllFreestylerViews(s) as VisitasFreestyler[],
    fms: fms.map(({ key, name, views, n }, i) => ({
      key, name,
      logo: logoFms(key),
      masVista: fms.length > 1 && i === 0,
      menosVista: fms.length > 1 && i === fms.length - 1,
      detalle: `${n} batalla${n === 1 ? '' : 's'} · ${porciento(views, total)}% del total`,
      ancho: porciento(views, maximo),
      visitas: fmtViews(views),
    })),
  }
})
</script>

<template>
  <div class="vt-wrap">
    <div class="section-title" style="margin-top:18px"><h2 style="font-size:22px">Visitas totales · {{ v.total }}</h2></div>
    <div class="vt-tabs"><button :class="['seg', { on: !porCompetidor }]" @click="porCompetidor = false">FMSs</button><button :class="['seg', { on: porCompetidor }]" @click="porCompetidor = true">Competidores ({{ v.competidores.length }})</button></div>
    <div :class="['vt-pane', { on: !porCompetidor }]">
      <div class="tb-list">
        <div v-for="(f, i) in v.fms" :key="f.key" class="tb-row vt-row">
          <span class="tb-pos">{{ i + 1 }}</span><img v-if="f.logo" class="tb-logo" :src="f.logo" alt="">
          <div class="tb-info">
            <div class="tb-names"><b>{{ f.name }}</b><template v-if="f.masVista">{{ ' ' }}<span class="vt-tag top">Más vista</span></template><template v-if="f.menosVista">{{ ' ' }}<span class="vt-tag low">Menos vista</span></template></div>
            <div class="tb-meta">{{ f.detalle }}</div><div class="vt-bar"><i :style="`width:${f.ancho}%`"></i></div>
          </div>
          <div class="tb-views">{{ f.visitas }}<small>visitas</small></div>
        </div>
        <p v-if="!v.fms.length" class="step-note">Sin datos.</p>
      </div>
      <p class="step-note" style="margin-top:6px">Suma de todas las batallas de cada FMS: liga, exhibiciones, extraplayers y Vida o muerte.</p>
    </div>
    <div :class="['vt-pane', { on: porCompetidor }]">
      <div class="tb-list"><FilaFreestyler v-for="(t, i) in v.competidores" :key="t.id" :puesto="i + 1" :de="t" /><p v-if="!v.competidores.length" class="step-note">Sin datos.</p></div>
      <p class="step-note" style="margin-top:6px">Fichados, exhibiciones y extraplayers, con sus visitas en todas las competiciones FMS de la temporada.</p>
    </div>
  </div>
</template>
