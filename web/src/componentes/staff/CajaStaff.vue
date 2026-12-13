<script setup lang="ts">
import { paginar } from '../../pantallas/pc.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado, useJuego } from '../../vue/juego'
import Paginador from '../comunes/Paginador.vue'
import Panel from '../mundo/Panel.vue'
import TarjetaStaff, { type FichaStaff } from './TarjetaStaff.vue'

/**
 * Los elegidos arriba y, debajo, la lista para elegir. Con todo elegido la lista se pliega:
 * `plegado` es la clave de state.ui que recuerda si el jugador la ha abierto.
 */
const props = defineProps<{
  titulo: string
  plazas: number
  pendiente: string
  elegidos: FichaStaff[]
  disponibles: FichaStaff[]
  plegado: string
  pagina: string
  porPagina: number
  plegable: boolean
  clase?: string
}>()
defineEmits<{ elegir: [nombre: string] }>()

const v = useJuego(() => {
  const abierta: boolean = !!estado().ui[props.plegado] || props.elegidos.length < props.plazas
  const { items, ...pag } = paginar(props.pagina, props.disponibles, props.porPagina, '')
  return { abierta, pag, visibles: items as FichaStaff[] }
})

function plegar(): void {
  const { ui } = estado()
  ui[props.plegado] = !ui[props.plegado]
  render()
}
</script>

<template>
  <div :class="['mu-pila', clase]">
    <Panel :titulo="titulo" :nota="`${elegidos.length} de ${plazas}`">
      <template #lado><slot name="botones"></slot><slot name="ayuda"></slot><button v-if="plegable" class="btn small" @click="plegar">{{ v.abierta ? 'Ocultar la lista' : 'Cambiar' }}</button><span v-else class="status pending">{{ pendiente }}</span></template>
      <slot></slot>
      <div class="spk-grid sel">
        <TarjetaStaff v-for="x in elegidos" :key="x.nombre" :de="x" elegido @pulsar="$emit('elegir', x.nombre)" />
        <span v-for="n in plazas - elegidos.length" :key="n" class="spk-hueco">Plaza libre</span>
      </div>
    </Panel>
    <Panel v-if="v.abierta" titulo="Elegir" nota="De más caro a más barato">
      <template #lado><Paginador :pag="v.pag" /></template>
      <div class="spk-grid"><TarjetaStaff v-for="x in v.visibles" :key="x.nombre" :de="x" :elegido="false" @pulsar="$emit('elegir', x.nombre)" /></div>
    </Panel>
  </div>
</template>
