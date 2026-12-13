<script setup lang="ts">
import { reactive } from 'vue'
import { STYLE_NAMES, styleOf } from '../../juego/datos/estilos.js'
import { devSaveStats } from '../../juego/nucleo/modo-desarrollador.js'
import { freestyler } from '../../vue/juego'

/** Modo desarrollador: cambiar los números de un freestyler desde su ficha. */
const props = defineProps<{ id: string }>()

const HYPE_INICIAL = 50

function leer() {
  const f = freestyler(props.id)
  return { nivel: f.nivel, fama: f.fama, hype: Math.round(f.hype ?? HYPE_INICIAL), estilo: styleOf(f) as string, leyenda: !!f.legend }
}
const datos = reactive(leer())

function guardar(): void {
  // al guardar los números se ajustan de 1 a 99: que se vea cómo quedaron
  if (devSaveStats(props.id, { ...datos })) Object.assign(datos, leer())
}
</script>

<template>
  <div class="dev-box">
    <span class="field-label" style="color:var(--aviso)">DEV · editar parámetros</span>
    <div class="formrow">
      <label class="dev-field">Nivel<input v-model="datos.nivel" type="number" min="1" max="99"></label>
      <label class="dev-field">Fama<input v-model="datos.fama" type="number" min="1" max="99"></label>
      <label class="dev-field">Hype<input v-model="datos.hype" type="number" min="1" max="99"></label>
      <label class="dev-field">Estilo<select v-model="datos.estilo"><option v-for="e in STYLE_NAMES" :key="e">{{ e }}</option></select></label>
      <label class="dev-check" style="width:auto;margin:0 0 8px;"><input v-model="datos.leyenda" type="checkbox"> Leyenda (oculto)</label>
      <button class="btn" @click="guardar">Guardar</button>
    </div>
  </div>
</template>
