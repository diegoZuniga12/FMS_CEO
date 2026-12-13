<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { Texto } from '../comunes/Texto'

/** «¿Seguro?»: título, explicación con un nombre destacado y dos botones. */
withDefaults(defineProps<{
  titulo: string
  antes: string
  destacado?: string
  despues?: string
  boton: string
  aceptar: () => void
  cancelar?: () => void
  /** Texto del botón de cancelar. */
  volver?: string
}>(), { volver: 'Cancelar', destacado: '', despues: '', cancelar: () => closeModal() })
</script>

<template>
  <h3><Texto :t="titulo" /></h3>
  <p class="step-note">{{ antes }}<b v-if="destacado">{{ destacado }}</b>{{ despues }}</p>
  <div class="modal-actions">
    <button class="btn" @click="cancelar">{{ volver }}</button>
    <button class="btn danger" @click="aceptar">{{ boton }}</button>
  </div>
</template>
