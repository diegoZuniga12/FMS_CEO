<script setup lang="ts">
import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'
import { Texto } from '../comunes/Texto'

defineProps<{ activa: 'fs' | 'jd' }>()

const PESTANAS = [['fs', '🎤 Competidores'], ['jd', '⚖️ Jurados']] as const

function abrir(clave: 'fs' | 'jd'): void {
  Object.assign(estado().ui, { dbTab: clave, dbQ: '' })
  render()
}
</script>

<template>
  <div class="db-seg"><button v-for="[clave, nombre] in PESTANAS" :key="clave" :class="['db-segb', { on: clave === activa }]" @click="abrir(clave)"><span><Texto :t="nombre" /></span></button></div>
</template>
