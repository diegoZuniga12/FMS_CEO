<script setup lang="ts">
import { fname } from '../../../juego/nucleo/estado.js'
import { fpt, ptbOf, votesAB } from '../../../juego/simulacion/batallas-fms.js'
import type { Batalla } from '../../../tipos'
import { Texto } from '../../comunes/Texto'
import FilaVisitas from '../visitas/FilaVisitas.vue'
import { useRevelar } from '../visitas/revelar'
import TotalVisitas from '../visitas/TotalVisitas.vue'
import type { Combate } from './datos'
import Escenario from './Escenario.vue'

/** Cómo quedó cada batalla; las visitas se descubren con un botón. */
const props = defineProps<{ clave: string; j: number; combates: Combate[]; mvp?: { id: string; pts: number } }>()
defineEmits<{ sigue: [] }>()

const MS = 1500
/** Con más batallas (World Series) cada franja es más baja y el resultado va en una sola línea. */
const CABEN_HOLGADAS = 6

const { vistas, completo, revelar, todas } = useRevelar(props.combates.length, { entre: 180, tarda: MS + 50 })
const total = props.combates.reduce((n, { m }) => n + (m.views ?? 0), 0)

function puntos(m: Batalla): string {
  const ptb = ptbOf(m) as [number, number] | null
  return ptb ? `${fpt(ptb[0])} – ${fpt(ptb[1])}` : 'vs'
}
</script>

<template>
  <Escenario con-lista>
    <div :class="['fm-sum', { muchas: combates.length > CABEN_HOLGADAS }]">
      <header class="fm-sum-cab"><div class="fm-lineup-t">Resultados de la jornada {{ j + 1 }}</div>
      <div v-if="mvp" class="fm-sum-mvp"><Texto t="⭐ MVP:" />{{ ' ' }}<b>{{ fname(mvp.id) }}</b> · {{ fpt(mvp.pts) }} puntos</div></header>
      <FilaVisitas v-for="({ m }, i) in combates" :key="i" :de="m" :centro="puntos(m)" :nota="votesAB(m)" :vista="vistas.has(i)" :ms="MS" destaca @revelar="revelar(i)" />
      <TotalVisitas :clave="clave" :total="total" :visible="completo" con-dinero />
    </div>
    <template #botones><button class="btn" @click="todas">Revelar todas</button><button class="btn primary" @click="$emit('sigue')">Continuar</button></template>
  </Escenario>
</template>
