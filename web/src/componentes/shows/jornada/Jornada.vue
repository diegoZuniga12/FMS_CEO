<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { temporada } from '../../../vue/juego'
import BotonX2 from '../BotonX2.vue'
import { anotar } from '../espectaculo'
import BatallaEnVivo from './BatallaEnVivo.vue'
import CartelJornada from './CartelJornada.vue'
import { cartelDe, combatesDe } from './datos'
import EntradaJornada from './EntradaJornada.vue'
import type { DatosJornada } from './jornada'
import MvpYTabla from './MvpYTabla.vue'
import ResultadosJornada from './ResultadosJornada.vue'

/** Una jornada de liga de principio a fin: entrada, cartel, batallas, resultados y MVP. */
const props = defineProps<{ datos: DatosJornada; alAcabar: () => void }>()

type Acto = 'entrada' | 'cartel' | 'batallas' | 'resultados' | 'mvp'

const { clave, j, sesion } = props.datos
const L = temporada().leagues[clave]!
const combates = combatesDe(L, j)
const carteles = cartelDe(L, combates, !props.datos.repetida && j === 0)
const mvp = L.mvps?.[j]

function dondeIba(): Acto {
  if (sesion?.phase === 'done') return 'resultados'
  if (sesion?.phase === 'mvp') return 'mvp'
  return sesion?.bn == null ? 'entrada' : 'batallas'
}

const acto = ref<Acto>(dondeIba())
const n = ref(sesion?.bn ?? 0)
const saltable = ref(false)
const batalla = useTemplateRef('batalla')

function verBatalla(cual: number): void {
  acto.value = 'batallas'
  n.value = cual
  anotar({ bn: cual })
}

function verResultados(): void {
  acto.value = 'resultados'
  saltable.value = false
  anotar({ phase: 'done' })
}

function verMvp(): void {
  if (!mvp) {
    props.alAcabar()
    return
  }
  acto.value = 'mvp'
  anotar({ phase: 'mvp' })
}

const seguir = (): void => (n.value + 1 < combates.length ? verBatalla(n.value + 1) : verResultados())

anotar({ phase: sesion?.phase ?? 'intro', bn: sesion?.bn })
</script>

<template>
  <div class="rbs rbs-enter fms" role="dialog" :aria-label="datos.titulo">
    <div class="rbs-top">
      <img class="rb-mark sm fm-logo" :src="datos.logo" alt="">
      <div class="rbs-que"><div class="rbs-title">{{ datos.titulo }}</div><div class="rbs-sub">{{ datos.fecha }}</div></div>
      <span class="top-spacer"></span><BotonX2 />
      <button v-show="saltable" class="btn small ghost" @click="batalla?.saltar()">Saltar batalla</button>
      <button v-show="acto !== 'resultados' && acto !== 'mvp'" class="btn small ghost" @click="verResultados">Saltar jornada</button>
    </div>
    <EntradaJornada v-if="acto === 'entrada'" :j="j" :carteles="carteles" @fin="acto = 'cartel'" />
    <CartelJornada v-else-if="acto === 'cartel'" :carteles="carteles" @fin="verBatalla(0)" />
    <BatallaEnVivo v-else-if="acto === 'batallas'" :key="n" ref="batalla" v-model:saltable="saltable" :clave="clave" :n="n" :combates="combates" @sigue="seguir" />
    <ResultadosJornada v-else-if="acto === 'resultados'" :clave="clave" :j="j" :combates="combates" :mvp="mvp" @sigue="verMvp" />
    <MvpYTabla v-else-if="mvp" :clave="clave" :j="j" :mvp="mvp" @fin="alAcabar" />
  </div>
</template>
