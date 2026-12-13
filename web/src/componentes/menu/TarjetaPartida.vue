<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { slotMeta } from '../../juego/nucleo/guardado.js'
import { menuDeleteSlot, menuImport, menuLoadSlot, menuNewSlot } from '../../pantallas/menu.js'
import { useJuego } from '../../vue/juego'
import EtiquetaModo from '../comunes/EtiquetaModo.vue'
import Estrellas from '../comunes/Estrellas.vue'
import { Texto } from '../comunes/Texto'

interface Resumen { name: string; mode?: string; stars: number; money: number; year?: number; phase?: string; lost?: boolean; t?: number | null }

/** `modo` decide los botones: empezar, cargar o elegir dónde importar. */
const props = defineProps<{ n: number; modo: 'new' | 'load' | 'import' }>()

const m = useJuego(() => slotMeta(props.n) as Resumen | null)

const FORMATO = { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' } as const
const guardada = (t: number): string => new Date(t).toLocaleString('es-ES', FORMATO)
</script>

<template>
  <div :class="['slot-card', { empty: !m }]">
    <div class="sl-n">Slot {{ n }}</div>
    <template v-if="m">
      <div class="sl-name">{{ m.name }}</div>
      <div class="sl-stars"><Estrellas :n="m.stars" /> <EtiquetaModo :modo="m.mode || 'empresario'" /></div>
      <div class="sl-line">{{ m.year ? `Temporada ${m.year}` : 'Pretemporada' }}{{ m.phase === 'done' ? ' · cerrada' : '' }}<template v-if="m.lost">{{ ' ' }}· <b class="neg"><Texto t="📉 Bancarrota" /></b></template></div>
      <div class="sl-line">{{ money(m.money) }}</div>
      <div v-if="m.t" class="sl-date">Guardado: {{ guardada(m.t) }}</div>
    </template>
    <div v-else class="sl-empty">Vacío</div>
    <div class="sl-acts">
      <button v-if="modo === 'new'" :class="['btn', { primary: !m }]" @click="menuNewSlot(n)">{{ m ? 'Sobrescribir' : 'Empezar aquí' }}</button>
      <button v-else-if="modo === 'import'" :class="['btn', { primary: !m }]" @click="menuImport(n)">{{ m ? 'Sobrescribir' : 'Importar aquí' }}</button>
      <template v-else>
        <button v-if="m" class="btn primary" @click="menuLoadSlot(n)">Cargar</button>
        <button class="btn" @click="menuImport(n)">Importar</button>
        <button v-if="m" class="btn danger icon" title="Borrar slot" :aria-label="`Borrar slot ${n}`" @click="menuDeleteSlot(n)"><Texto t="🗑" /></button>
      </template>
    </div>
  </div>
</template>
