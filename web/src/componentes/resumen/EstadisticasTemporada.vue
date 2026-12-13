<script setup lang="ts">
import { computed, ref } from 'vue'
import { ascOn } from '../../juego/competiciones/ascenso.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import AscensoTemporada from './AscensoTemporada.vue'
import TopBatallas from './TopBatallas.vue'
import TopFreestylers from './TopFreestylers.vue'
import VisitasTotales from './VisitasTotales.vue'

/** La mitad derecha del resumen: lo más visto, el ascenso y las visitas totales. */
const props = defineProps<{ num: number }>()

const PESTANAS = [
  { titulo: 'Top 10 batallas', contenido: TopBatallas },
  { titulo: 'Top 10 freestylers', contenido: TopFreestylers },
  { titulo: '⬆️ Ascenso', contenido: AscensoTemporada, soloConAscenso: true },
  { titulo: '📊 Visitas totales', contenido: VisitasTotales, clase: 'vt' },
]

const conAscenso = useJuego(() => !!ascOn(temporadaNum(props.num)))
const pestanas = computed(() => PESTANAS.filter((p) => conAscenso.value || !p.soloConAscenso))
const elegida = ref(PESTANAS[0]!.titulo)
</script>

<template>
  <div class="sum-right">
    <div class="sum-tabs"><button v-for="p in pestanas" :key="p.titulo" :class="['seg', p.clase, { on: p.titulo === elegida }]" @click="elegida = p.titulo"><Texto :t="p.titulo" /></button></div>
    <div v-for="p in pestanas" :key="p.titulo" :class="['sum-pane', { on: p.titulo === elegida }]"><component :is="p.contenido" :num="num" /></div>
  </div>
</template>
