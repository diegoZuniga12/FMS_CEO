<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import Estrellas from '../comunes/Estrellas.vue'
import AvisoBancarrota from './AvisoBancarrota.vue'
import EstadisticasTemporada from './EstadisticasTemporada.vue'
import FilasCampeones from './FilasCampeones.vue'

/** Balance y campeones de una temporada del historial. */
const props = defineProps<{ num: number }>()

const v = useJuego(() => {
  const { summary, year } = temporadaNum(props.num)
  const { starsAfter, income, salaries, production, repDelta, emptyMonths } = summary!
  const balance = income - salaries - production
  return {
    anio: year,
    estrellas: starsAfter,
    ingresos: money(income),
    gastos: `−${money(salaries + production)}`,
    balance: money(balance),
    ganas: balance >= 0,
    reputacion: `${repDelta >= 0 ? '+' : ''}${Math.round(repDelta)}`,
    mesesSinEventos: emptyMonths,
  }
})
</script>

<template>
  <h3>Temporada {{ v.anio }}</h3>
  <div class="sum-grid">
    <div class="sum-left">
      <Estrellas :n="v.estrellas" />
      <div class="sum-sec">Campeones</div><FilasCampeones :num="num" />
      <div class="sum-sec">Balance</div>
      <div class="sum-row"><span>Ingresos</span><b class="pos-v">{{ v.ingresos }}</b></div>
      <div class="sum-row"><span>Gastos</span><b class="neg-v">{{ v.gastos }}</b></div>
      <div class="sum-row sum-total"><span>Balance</span><b :class="v.ganas ? 'pos-v' : 'neg-v'">{{ v.balance }}</b></div>
      <div class="sum-row"><span>Reputación</span><b>{{ v.reputacion }}</b></div>
      <div class="sum-row"><span>Meses sin eventos</span><b>{{ v.mesesSinEventos }}</b></div>
      <AvisoBancarrota :num="num" />
    </div>
    <EstadisticasTemporada :num="num" />
  </div>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
