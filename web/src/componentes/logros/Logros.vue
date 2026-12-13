<script setup lang="ts">
import { ACHIEVEMENTS, achStore } from '../../juego/nucleo/logros.js'
import type { Logro } from '../../tipos'
import { Texto } from '../comunes/Texto'
import { seguir } from '../shows/espectaculo'
import IconoLogro from './IconoLogro.vue'
import InsigniaLogro from './InsigniaLogro.vue'

/** Todos los logros, con los conseguidos primero. */
defineProps<{ volver?: () => void }>()

const todos = ACHIEVEMENTS as Logro[]
/** Cuándo se consiguió cada uno. */
const fechas = achStore() as Record<string, number>
const hechos = todos.filter((a) => fechas[a.id])
const puntos = (de: Logro[]): number => de.reduce((suma, a) => suma + (a.pts ?? 0), 0)
const total = puntos(todos)
const porcentaje = Math.round((hechos.length * 100) / todos.length)

const dia = (cuando: number): string => new Date(cuando).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })

const lista = [...todos].sort((a, b) => (fechas[b.id] ?? 0) - (fechas[a.id] ?? 0)).map((logro) => {
  const cuando = fechas[logro.id]
  const secreto = !!logro.hidden && !cuando
  return {
    logro, secreto, fecha: cuando ? dia(cuando) : null,
    nombre: secreto ? 'Logro secreto' : logro.name,
    explicacion: secreto ? 'Sigue jugando para descubrirlo.' : logro.desc,
  }
})
</script>

<template>
  <h3 class="ach-title"><IconoLogro :tam="30" /> Logros</h3>
  <div class="ach-head">
    <div class="ach-sum"><b>{{ hechos.length }}</b> / {{ todos.length }} desbloqueados<template v-if="total"> · <b>{{ puntos(hechos) }}</b> / {{ total }}G</template></div>
    <div class="ach-bar"><i :style="`width:${porcentaje}%`"></i></div><small>{{ porcentaje }}% completado</small>
  </div>
  <div class="ach-list">
    <div v-for="l in lista" :key="l.logro.id" :class="['ach-item', l.fecha ? 'on' : 'off']">
      <span class="ach-ic"><Texto v-if="l.secreto" t="🔒" /><InsigniaLogro v-else :logro="l.logro" :tam="32" /></span><span class="ach-tx"><b>{{ l.nombre }}</b><small>{{ l.explicacion }}</small></span>
      <span class="ach-meta"><span v-if="l.logro.pts" class="ach-pts">{{ l.logro.pts }}G</span><small v-if="l.fecha">{{ l.fecha }}</small></span>
    </div>
  </div>
  <div class="modal-actions"><button v-if="volver" class="btn" @click="volver">‹ Ajustes</button><button class="btn primary" @click="seguir">Cerrar</button></div>
</template>
