<script setup lang="ts">
import { exhibCost } from '../../juego/eventos/exhibiciones.js'
import { dineroCorto } from '../../vue/dinero'
import { freestyler, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ clave: string; id: string | null; n: 1 | 2 }>()
defineEmits<{ quitar: [] }>()

const v = useJuego(() => {
  const f = props.id ? freestyler(props.id) : undefined
  return f ? { f, datos: `${f.country} · fama ${f.fama} · ${dineroCorto(exhibCost(f, props.clave))}` } : null
})
</script>

<template>
  <button v-if="v" class="ex-slot on" title="Quitar" @click="$emit('quitar')"><Avatar :de="v.f" :tam="34" /><span><b>{{ v.f.name }}</b><small>{{ v.datos }}</small></span><i><Texto t="✕" /></i></button>
  <div v-else class="ex-slot"><span class="sp-plus">+</span><span><b>Freestyler {{ n }}</b><small>Elige abajo</small></span></div>
</template>
