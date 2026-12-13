<script setup lang="ts">
import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado, useJuego } from '../../vue/juego'
import { sedesDe } from './sedes'

/** Las jornadas con su ciudad; la que se pulsa es la que se está eligiendo. */
const props = defineProps<{ clave: string }>()

const v = useJuego(() => sedesDe(props.clave))

function elegir(j: number): void {
  estado().ui[`venJ_${props.clave}`] = j
  render()
}
</script>

<template>
  <div class="ven-chips"><button v-for="x in v.jornadas" :key="x.j" :class="['ven-chip', { on: x.j === v.jornada, done: x.jugada }]" :disabled="x.jugada" @click="elegir(x.j)"><b>J{{ x.j + 1 }}</b><span>{{ x.ciudad }}</span></button></div>
</template>
