<script setup lang="ts">
import { computed } from 'vue'
import { udef } from '../../juego/competiciones/under.js'
import { ldef, LOGOS, RB_LOGO } from '../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import type { Competicion } from '../../tipos'
import { logoUnder } from './logo-under'

/** Logo de cualquier competición; si no tiene, sus siglas sobre su color. */
const props = defineProps<{ de: Competicion; tam: number }>()

function logoDe({ kind, key }: Competicion): string | null | undefined {
  if (kind === 'fu') return (EXTRA_IMG as Record<string, string>).fms_under
  if (kind === 'rb' || kind === 'rbi') return RB_LOGO
  return kind === 'under' ? logoUnder(key) : (LOGOS as Record<string, string>)[key]
}

interface Definicion { short?: string; badge?: string; color?: string; fg?: string }

const logo = computed(() => logoDe(props.de))
const siglas = computed(() => {
  const { kind, key } = props.de
  const def = (kind === 'under' ? udef(key) : ldef(key)) as Definicion | undefined
  return { texto: def?.short ?? '', color: `background:${def?.badge || def?.color || '#333'};color:${def?.fg || '#fff'}` }
})
</script>

<template>
  <img v-if="logo" :src="logo" alt="" :style="`width:${tam}px;height:${tam}px`">
  <span v-else class="pal-badge" :style="`width:${tam}px;height:${tam}px;${siglas.color}`">{{ siglas.texto }}</span>
</template>
