<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { DOW, MESES } from '../../../juego/datos/constantes.js'
import { clamp } from '../../../juego/datos/generador-freestylers.js'
import { dateToDay, dayToDate, fmtDay } from '../../../juego/nucleo/fechas.js'
import { dayEventInfo } from '../../../juego/simulacion/calendario.js'
import { useEspera } from '../../../vue/espera'
import { temporada } from '../../../vue/juego'
import TextoRico from '../../comunes/TextoRico.vue'
import { negrita, type Pieza } from '../../comunes/texto-rico'

/** El año entero en pantalla, con los días pasando hasta la fecha de destino. */
const props = defineProps<{ modo: 'event' | 'year'; destino: number; finDeAno: boolean; alLlegar: () => void }>()

const SEMANA = 7
/** Lo que dura todo el recorrido, y los límites de cada día, en milisegundos. */
const RECORRIDO = { event: 2000, year: 4200 }
const PASO = { minimo: 12, maximo: 120 }

const s = temporada()
const { year } = s

type Fecha = { label: string; cls: string; color?: string } | null

const meses = (MESES as string[]).map((nombre, m) => {
  const primero: number = dateToDay(year, m, 1)
  const cuantos = new Date(Date.UTC(year, m + 1, 0)).getUTCDate()
  return {
    nombre,
    huecos: (dayToDate(year, primero).getUTCDay() + 6) % SEMANA, // la semana empieza en lunes
    dias: Array.from({ length: cuantos }, (_, i) => {
      const fecha = dayEventInfo(s, primero + i) as Fecha
      return { d: primero + i, numero: i + 1, clase: fecha ? `ev ${fecha.cls}` : '', color: fecha?.color ? `--ev:${fecha.color}` : undefined, aviso: fecha?.label ?? '' }
    }),
  }
})

function anunciar(): Pieza[] {
  if (props.modo === 'year') return [props.finDeAno ? 'Simulando hasta el fin de año…' : 'Hasta la votación de Red Bull…']
  const fecha = dayEventInfo(s, props.destino) as Fecha
  return ['Próxima fecha: ', negrita(fecha?.label ?? '—'), ` · ${fmtDay(year, props.destino)}`]
}
const aviso = anunciar()

const { esperar } = useEspera()
const rejilla = ref<HTMLElement>()
const dia = ref(s.day)
const fecha = computed(() => fmtDay(year, dia.value))
const estadoDe = (d: number): string => (d < dia.value ? 'past' : d === dia.value ? 'now' : '')

watch(dia, (d) => {
  if (d % SEMANA === 0 || d === props.destino) rejilla.value?.querySelector('.now')?.scrollIntoView({ block: 'nearest' })
}, { flush: 'post' })

onMounted(async () => {
  const paso = clamp(RECORRIDO[props.modo] / (props.destino - dia.value), PASO.minimo, PASO.maximo)
  await esperar(350)
  while (dia.value < props.destino) {
    dia.value++
    if (dia.value < props.destino) await esperar(paso)
  }
  await esperar(450)
  props.alLlegar()
})
</script>

<template>
  <div class="ca" role="dialog" aria-label="Avanzando el calendario">
    <div class="ca-top"><div><div class="rbs-title">Calendario {{ year }}</div><div class="rbs-sub">{{ fecha }}</div></div><span class="top-spacer"></span><button class="btn small ghost" @click="alLlegar">Saltar</button></div>
    <div ref="rejilla" class="ca-grid">
      <div v-for="m in meses" :key="m.nombre" class="ca-m">
        <div class="ca-mt">{{ m.nombre }}</div>
        <div class="ca-days">
          <i v-for="l in DOW" :key="l">{{ l }}</i><span v-for="h in m.huecos" :key="h"></span>
          <span v-for="c in m.dias" :key="c.d" v-memo="[estadoDe(c.d)]" :class="['ca-d', estadoDe(c.d), c.clase, { target: c.d === destino }]" :style="c.color" :title="c.aviso">{{ c.numero }}</span>
        </div>
      </div>
    </div>
    <div class="ca-next"><TextoRico :de="aviso" /></div>
  </div>
</template>
