<script setup lang="ts">
import { fname } from '../../../juego/nucleo/estado.js'
import type { Batalla } from '../../../tipos'
import FilaVisitas from './FilaVisitas.vue'
import { useRevelar } from './revelar'
import TotalVisitas from './TotalVisitas.vue'

/** Ventana con las batallas de un evento y sus visitas por descubrir. */
const props = defineProps<{
  clave: string
  titulo: string
  logo?: string
  nota?: string
  rondas: { nombre?: string; batallas: Batalla[] }[]
  conDinero?: boolean
  alSeguir: () => void
}>()

const MS = 1400

const todasLasBatallas = props.rondas.flatMap((r) => r.batallas)
const total = todasLasBatallas.reduce((n, m) => n + (m.views ?? 0), 0)
const { vistas, completo, revelar, todas } = useRevelar(todasLasBatallas.length, { entre: 150, tarda: MS + 50 })
const numeradas = props.rondas.map(({ nombre, batallas }) => ({ nombre, batallas: batallas.map((m) => ({ m, i: todasLasBatallas.indexOf(m) })) }))
</script>

<template>
  <h3><img v-if="logo" class="un-logo" :src="logo" alt="">{{ titulo }}</h3>
  <p v-if="nota" class="step-note">{{ nota }}</p>
  <div :class="['kov', { partido: rondas.length > 1 }]">
    <section v-for="(r, n) in numeradas" :key="n"><div v-if="r.nombre" class="kov-h">{{ r.nombre }}</div><FilaVisitas v-for="{ m, i } in r.batallas" :key="i" :de="m" centro="vs" :nota="`gana ${fname(m.result!.winner)}`" :vista="vistas.has(i)" :ms="MS" @revelar="revelar(i)" /></section>
  </div>
  <TotalVisitas :clave="clave" :total="total" :visible="completo" :con-dinero="conDinero" />
  <div class="modal-actions"><button class="btn" @click="todas">Revelar todas</button><button class="btn primary" @click="alSeguir">Seguir</button></div>
</template>
