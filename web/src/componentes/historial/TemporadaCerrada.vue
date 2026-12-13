<script setup lang="ts">
import { ascOf, ascOn } from '../../juego/competiciones/ascenso.js'
import { INTL, ldef } from '../../juego/datos/constantes.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { isPC } from '../../pantallas/pc.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import BotonLiga from '../comunes/BotonLiga.vue'
import Pestanas, { type Pestana } from '../comunes/Pestanas.vue'
import { Texto } from '../comunes/Texto'
import AscensoTemporada from '../resumen/AscensoTemporada.vue'
import { showSeasonSummary } from '../resumen/ventanas'
import CampeonesTemporada from './CampeonesTemporada.vue'
import InternacionalCerrada from './InternacionalCerrada.vue'
import LigaCerrada from './LigaCerrada.vue'

/** Una temporada terminada: campeones, clasificaciones y todas las jornadas. */
const props = defineProps<{ num: number; clave?: string }>()

const v = useJuego(() => {
  const s = temporadaNum(props.num)
  const ligas = s.activeKeys.filter((k) => s.leagues[k])
  const conInternacional = !!(s.intl.bracket && s.intl.champion)
  const opciones = conInternacional ? [...ligas, INTL.key] : ligas
  return {
    anio: s.year,
    enPC: isPC(),
    conBalance: !!s.summary,
    ascenso: ascOn(s) ? `⬆️ ${ascOf(s).mode === 'under' ? 'FMS Under' : 'Ranking de ascenso'}` : '',
    opciones,
    pestanas: [...opciones.map((k): Pestana => ({ clave: k, titulo: k === INTL.key ? 'Internacional' : ldef(k)!.name.replace('FMS ', '') })), { clave: 'campeones', titulo: 'Campeones' }],
    elegida: props.clave && opciones.includes(props.clave) ? props.clave : ligas[0],
  }
})
</script>

<template>
  <div class="detail-head"><div class="back-link" style="margin:0" @click="goto('history')">‹ Historial</div><h1>Temporada {{ v.anio }}</h1><span class="top-spacer"></span><button v-if="v.conBalance" class="btn small" @click="showSeasonSummary(num)"><Texto t="📊 Balance y campeones" /></button></div>
  <Pestanas v-if="v.enPC" id="hseason" :pestanas="v.pestanas">
    <template v-for="k in v.opciones" :key="k" #[k]>
      <InternacionalCerrada v-if="k === INTL.key" :num="num" />
      <LigaCerrada v-else :num="num" :clave="k" />
    </template>
    <template #campeones>
      <CampeonesTemporada :num="num" />
      <template v-if="v.ascenso">
        <div class="section-title"><h2><Texto :t="v.ascenso" /></h2></div>
        <AscensoTemporada :num="num" breve />
      </template>
    </template>
  </Pestanas>
  <template v-else>
    <CampeonesTemporada :num="num" />
    <template v-if="v.ascenso">
      <div class="section-title"><h2><Texto :t="v.ascenso" /></h2></div>
      <AscensoTemporada :num="num" breve />
    </template>
    <div class="section-title"><h2>Ligas</h2></div>
    <div class="hs-tabs"><BotonLiga v-for="k in v.opciones" :key="k" :clave="k" :elegida="k === v.elegida" :texto="k === INTL.key ? 'INTER' : undefined" @click="goto('hseason', { num, key: k })" /></div>
    <InternacionalCerrada v-if="v.elegida === INTL.key" :num="num" />
    <LigaCerrada v-else-if="v.elegida" :num="num" :clave="v.elegida" />
    <div v-else class="empty-state">Sin ligas esta temporada.</div>
  </template>
</template>
