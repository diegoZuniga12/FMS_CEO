<script setup lang="ts">
import { rbByDay } from '../../juego/competiciones/red-bull.js'
import { ldef } from '../../juego/datos/constantes.js'
import { dayToDate, daysInYear } from '../../juego/nucleo/fechas.js'
import { eventsByDay } from '../../juego/simulacion/calendario.js'
import type { EventoUnico } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'

/** Las semanas alrededor de la jornada, para elegir un día libre. */
const props = defineProps<{ ev: EventoUnico; dias: number[]; elegido: number | null }>()
defineEmits<{ elegir: [dia: number] }>()

const SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const casillas = useJuego(() => {
  const { year } = temporada()
  const jornada = props.ev.jday!
  const fecha = (d: number): Date => dayToDate(year, d)
  const diaSemana = (d: number): number => (fecha(d).getUTCDay() + 6) % 7 // lunes = 0
  const eventos = eventsByDay(temporada()) as Record<number, { key: string }>
  const redBull = rbByDay(temporada()) as Record<number, unknown>
  const libres = new Set(props.dias)
  const primero = jornada - 2 - diaSemana(jornada - 2)
  const hasta = Math.max(...props.dias) + 1
  const ultimo = hasta + 6 - diaSemana(hasta)

  const clase = (d: number): string => (d === jornada ? 'jor' : !libres.has(d) ? 'off' : d === props.elegido ? 'sel' : 'ok')
  const motivo = (d: number): string => {
    if (d === jornada) return `J${props.ev.j! + 1}`
    return eventos[d] ? ldef(eventos[d].key)!.short : redBull[d] ? 'RB' : ''
  }
  return Array.from({ length: ultimo - primero + 1 }, (_, i) => primero + i).map((d) => {
    if (d < 0 || d >= daysInYear(year)) return { d, fuera: true as const }
    const numero = fecha(d).getUTCDate()
    return { d, fuera: false as const, numero, clase: clase(d), libre: libres.has(d), motivo: motivo(d), mes: numero === 1 || d === primero ? MESES[fecha(d).getUTCMonth()] : '' }
  })
})
</script>

<template>
  <div class="mcal">
    <div class="mcal-h"><span v-for="l in SEMANA" :key="l">{{ l }}</span></div>
    <div class="mcal-g">
      <template v-for="c in casillas" :key="c.d">
        <span v-if="c.fuera" class="mc off"></span>
        <button v-else-if="c.libre" :class="['mc', c.clase]" @click="$emit('elegir', c.d)"><small v-if="c.mes">{{ c.mes }}</small><b>{{ c.numero }}</b></button>
        <span v-else :class="['mc', c.clase]"><small v-if="c.mes">{{ c.mes }}</small><b>{{ c.numero }}</b><i v-if="c.motivo">{{ c.motivo }}</i></span>
      </template>
    </div>
  </div>
</template>
