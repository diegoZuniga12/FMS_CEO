<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { nextSeason } from '../../juego/simulacion/simulacion.js'
import { toMenu } from '../../pantallas/menu.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { ResumenTemporada } from '../../tipos'
import { empresa, temporada, temporadaNum, useJuego } from '../../vue/juego'
import Estrellas from '../comunes/Estrellas.vue'
import { Texto } from '../comunes/Texto'
import AvisoBancarrota from './AvisoBancarrota.vue'
import AvisoEstrella from './AvisoEstrella.vue'
import EstadisticasTemporada from './EstadisticasTemporada.vue'
import FilasCampeones from './FilasCampeones.vue'

/** Resumen al terminar la temporada, con el botón para preparar la siguiente. */
const props = defineProps<{ num: number }>()

function cambioEstrella({ starsAfter, starsBefore }: ResumenTemporada): { clase: string; texto: string } | null {
  if (starsAfter > starsBefore) return { clase: 'pos-v', texto: '¡Subes de estrella!' }
  return starsAfter < starsBefore ? { clase: 'neg-v', texto: 'Bajas una estrella' } : null
}

const v = useJuego(() => {
  const s = temporadaNum(props.num)
  const m = s.summary!
  const balance = m.income - m.salaries - m.production
  return {
    anio: s.year,
    estrellas: m.starsAfter,
    cambio: cambioEstrella(m),
    ingresos: money(m.income),
    visitas: m.views ? money(m.views) : '',
    patrocinios: m.sponsors ? money(m.sponsors) : '',
    contratos: `−${money(m.salaries)}`,
    produccion: `−${money(m.production)}`,
    balance: money(balance),
    ganas: balance >= 0,
    reputacion: `${m.repDelta >= 0 ? '+' : ''}${Math.round(m.repDelta)}`,
    subeReputacion: m.repDelta >= 0,
    mesesSinEventos: m.emptyMonths,
    marcas: s.newSponsorOffers ? `🤝 ¡Nueva estrella! ${s.newSponsorOffers} marcas quieren patrocinarte.` : '',
    esLaUltima: s === temporada() && s.phase === 'done',
    perdida: !!empresa().lost,
  }
})

function volverAlMenu(): void {
  closeModal()
  toMenu()
}
</script>

<template>
  <h3>Temporada {{ v.anio }}</h3>
  <div class="sum-grid">
    <div class="sum-left">
      <div style="margin-bottom:10px;"><Estrellas :n="v.estrellas" />{{ ' ' }}<span v-if="v.cambio" :class="v.cambio.clase">{{ v.cambio.texto }}</span></div>
      <AvisoEstrella :num="num" />
      <div class="sum-sec">Campeones</div><FilasCampeones :num="num" />
      <div class="sum-sec">Balance</div>
      <div class="sum-row"><span>Ingresos (taquilla + visitas)</span><b class="pos-v">{{ v.ingresos }}</b></div>
      <div v-if="v.visitas" class="sum-row"><span>· de ellos, por visitas</span><b class="pos-v">{{ v.visitas }}</b></div>
      <div v-if="v.patrocinios" class="sum-row"><span>· de ellos, patrocinios</span><b class="pos-v">{{ v.patrocinios }}</b></div>
      <div class="sum-row"><span>Contratos</span><b class="neg-v">{{ v.contratos }}</b></div>
      <div class="sum-row"><span>Producción de eventos</span><b class="neg-v">{{ v.produccion }}</b></div>
      <div class="sum-row sum-total"><span>Balance</span><b :class="v.ganas ? 'pos-v' : 'neg-v'">{{ v.balance }}</b></div>
      <div class="sum-row"><span>Reputación ganada</span><b :class="v.subeReputacion ? 'pos-v' : 'neg-v'">{{ v.reputacion }}</b></div>
      <div class="sum-row"><span>Meses sin eventos</span><b>{{ v.mesesSinEventos }}</b></div>
      <AvisoBancarrota :num="num" />
      <div v-if="v.marcas" class="banner sp-banner" style="margin:8px 0"><span><Texto :t="v.marcas" /></span></div>
    </div>
    <EstadisticasTemporada :num="num" />
  </div>
  <div class="modal-actions">
    <button class="btn" @click="closeModal()">Cerrar</button>
    <template v-if="v.esLaUltima"><button v-if="v.perdida" class="btn primary" @click="volverAlMenu">Volver al menú</button><button v-else class="btn primary" @click="nextSeason()">Preparar temporada {{ v.anio + 1 }}</button></template>
  </div>
</template>
