<script setup lang="ts">
import { computed } from 'vue'
import { venPick } from '../../pantallas/sedes.js'
import { useJuego } from '../../vue/juego'
import { nombreZona, sedesDe, type Zona } from './sedes'

const props = defineProps<{ clave: string }>()
/** Nombre de la zona que hay debajo del ratón. */
const senalada = defineModel<string>({ default: '' })

const v = useJuego(() => sedesDe(props.clave))

const medidas = computed(() => {
  const { w, h } = v.value.mapa
  return { punto: Math.max(5, Math.min(w, h) / 55), letra: Math.round(Math.max(13, Math.max(w, h) / 40)) }
})

const zonas = computed(() => v.value.mapa.r.map((z: Zona) => {
  const usada = v.value.usadaEn.get(z.id)
  return { ...z, nombre: nombreZona(z, usada), usada, clase: usada === v.value.jornada ? 'sel' : usada == null ? '' : 'used' }
}))
</script>

<template>
  <svg :class="['ven-map', { rot: v.mapa.rot }]" :viewBox="`0 0 ${v.mapa.w} ${v.mapa.h}`" preserveAspectRatio="xMidYMid meet">
    <template v-for="z in zonas" :key="z.id">
      <path :class="['vz', z.clase]" :d="z.d" @click="venPick(clave, z.id)" @mouseenter="senalada = z.nombre" @mouseleave="senalada = ''"><title>{{ z.nombre }}</title></path>
      <circle v-if="z.dot" :class="['vz vdot', z.clase]" :cx="z.x" :cy="z.y" :r="medidas.punto" @click="venPick(clave, z.id)" @mouseenter="senalada = z.nombre" @mouseleave="senalada = ''"><title>{{ z.nombre }}</title></circle>
    </template>
    <template v-for="z in zonas" :key="`t${z.id}`"><text v-if="z.usada != null" :class="['vlab', { sel: z.usada === v.jornada }]" :x="z.x" :y="z.y" text-anchor="middle" :style="`font-size:${medidas.letra}px`">J{{ z.usada + 1 }}</text></template>
  </svg>
</template>
