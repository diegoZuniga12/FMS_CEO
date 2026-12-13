<script setup lang="ts">
import { MESES, MESES_C } from '../../juego/datos/constantes.js'
import { monthOf } from '../../juego/nucleo/fechas.js'
import { monthsWithEvents, seasonEvents } from '../../juego/simulacion/calendario.js'
import { empresa, temporada, useJuego } from '../../vue/juego'
import Panel from '../mundo/Panel.vue'

defineProps<{ mes: number }>()
defineEmits<{ ir: [mes: number] }>()

const v = useJuego(() => {
  const s = temporada()
  const eventos = seasonEvents(s).map((e: { day: number }) => monthOf(s.year, e.day) as number)
  const vacios = MESES_C.length - monthsWithEvents(s).size
  return {
    meses: MESES_C.map((corto: string, i: number) => ({ corto, nombre: MESES[i], cuantos: eventos.filter((m: number) => m === i).length })),
    vacios,
    reputacion: vacios * (8 + 2 * empresa().stars),
  }
})
</script>

<template>
  <Panel titulo="Año completo">
    <div class="month-strip"><button v-for="(m, i) in v.meses" :key="i" :class="['ms-cell', { empty: !m.cuantos, cur: i === mes }]" :title="m.nombre" @click="$emit('ir', i)">{{ m.corto }}<span class="n">{{ m.cuantos }}</span></button></div>
    <p v-if="!v.vacios" class="step-note">Ningún mes se queda sin eventos.</p>
    <p v-else class="step-note">{{ v.vacios === 1 ? 'Hay 1 mes' : `Hay ${v.vacios} meses` }} sin eventos: −{{ v.reputacion }} de reputación.</p>
  </Panel>
</template>
