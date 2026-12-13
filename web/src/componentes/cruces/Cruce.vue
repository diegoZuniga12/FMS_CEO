<script setup lang="ts">
import { freestyler, useJuego } from '../../vue/juego'
import Enfrentamiento, { type Bando } from './Enfrentamiento.vue'

/** Un cruce que aún no se ha jugado. Lo que va debajo lo pone quien lo usa. */
const props = defineProps<{ a: string; b: string }>()

function bando(id: string): Bando {
  const quien = freestyler(id)
  return { quien, nombre: quien?.name ?? '—', nota: quien ? `Nivel ${quien.nivel}` : '' }
}
const v = useJuego(() => ({ a: bando(props.a), b: bando(props.b) }))
</script>

<template>
  <Enfrentamiento :a="v.a" :b="v.b"><slot></slot></Enfrentamiento>
</template>
