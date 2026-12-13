<script setup lang="ts">
import { type Component } from 'vue'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'

/** Marco de todas las ventanas. Se cierra al pulsar fuera, salvo que esté bloqueada. */
const props = defineProps<{ contenido: Component; datos: Record<string, unknown>; clase: string; bloqueada: boolean; entrando: boolean }>()

function pulsarFondo(): void {
  if (!props.bloqueada) closeModal()
}
</script>

<template>
  <div :class="['modal-bg', { enter: entrando, locked: bloqueada }]" @click.self="pulsarFondo">
    <div :class="['modal', clase]"><component :is="contenido" v-bind="datos" /></div>
  </div>
</template>
