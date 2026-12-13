<script setup lang="ts">
import { reactive } from 'vue'
import { STYLES, STYLE_NAMES, styleOf } from '../../juego/datos/estilos.js'
import { guardarCompetidor } from '../../juego/nucleo/editor-competidores.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { Freestyler } from '../../tipos'
import Avatar from '../comunes/Avatar.vue'
import SubirFoto from '../comunes/SubirFoto.vue'
import { Texto } from '../comunes/Texto'
import { openEditor } from './ventanas'

/** De los reales se cambian los números y el estilo; de los tuyos, también el nombre y la foto. */
const { f } = defineProps<{ f: Freestyler & { _base?: boolean } }>()

const BARRAS = [['nivel', 'Nivel', '#ff2436'], ['fama', 'Fama', '#EFCB5E'], ['hype', 'Hype', '#b26bff']] as const
const HYPE_INICIAL = 50

const d = reactive({
  id: f.id, name: f.name, photo: f.photo ?? null, nivel: f.nivel, fama: f.fama, hype: Math.round(f.hype ?? HYPE_INICIAL), style: styleOf(f) as string,
})
const conNumeros = !f._base
const estilos = STYLES as Record<string, { txt: string }>

function guardar(): void {
  if (!guardarCompetidor({ ...d })) return
  render()
  openEditor()
}
</script>

<template>
  <h3><Texto t="✏️ Editar" /> · {{ f.name }}</h3>
  <div class="nf-wrap">
    <SubirFoto v-if="f.custom" v-model="d.photo" titulo="Cambiar imagen" />
    <div v-else class="nf-photo locked"><Avatar :de="f" :tam="120" :letra="40" style="width:100%;height:100%;border-radius:14px" /></div>
    <div class="nf-fields">
      <label v-if="f.custom" class="field-label">Nombre (aka)<input id="ed_name" v-model="d.name" maxlength="30"></label>
      <div v-else class="field-label">Nombre<div class="ed-lock">{{ f.name }} <small><Texto t="🔒 no editable" /></small></div></div>
      <div v-if="conNumeros" class="ed-sls">
        <label v-for="[clave, nombre, color] in BARRAS" :key="clave" class="ed-sl"><span>{{ nombre }}</span><input v-model.number="d[clave]" type="range" min="1" max="99" :style="`accent-color:${color}`"><b>{{ d[clave] }}</b></label>
      </div>
      <label class="field-label">Estilo<select v-model="d.style"><option v-for="e in STYLE_NAMES" :key="e">{{ e }}</option></select></label>
      <p class="step-note" style="margin:2px 0 0">{{ estilos[d.style]!.txt }}</p>
      <p v-if="conNumeros" class="step-note" style="margin:6px 0 0">El salario se recalcula con el nuevo nivel y fama (los contratos ya firmados no cambian).</p>
    </div>
  </div>
  <div class="modal-actions"><button class="btn" @click="openEditor">Volver</button><button class="btn primary" @click="guardar">Guardar</button></div>
</template>
