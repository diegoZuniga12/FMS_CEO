<script setup lang="ts">
import { reactive } from 'vue'
import { STYLES, STYLE_NAMES } from '../../juego/datos/estilos.js'
import { CUSTOM_COUNTRIES, customFS } from '../../juego/nucleo/competidores-propios.js'
import { crearCompetidor } from '../../juego/nucleo/editor-competidores.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'
import SubirFoto from '../comunes/SubirFoto.vue'
import { Texto } from '../comunes/Texto'
import { openAddFS, openSettings } from './ventanas'

interface Borrador { name: string; country: string; style: string; photo: string | null }

// en state.ui para no perder lo escrito si se cierra la ventana sin querer
const { ui } = estado()
ui.newFS ??= { name: '', country: 'España', style: 'Punchline', photo: null }
const d = reactive<Borrador>(ui.newFS)

const creados = customFS() as { cid: string; name: string; country: string; photo?: string | null }[]
const estilos = STYLES as Record<string, { txt: string }>

function anadir(): void {
  if (!crearCompetidor(d)) return
  ui.newFS = null
  openAddFS()
  render()
}
</script>

<template>
  <h3><Texto t="➕ Añadir competidor" /></h3>
  <div class="nf-wrap">
    <SubirFoto v-model="d.photo" />
    <div class="nf-fields">
      <label class="field-label">Nombre (aka)<input id="nf_name" v-model="d.name" maxlength="30" placeholder="Nombre del freestyler"></label>
      <label class="field-label">Nacionalidad<select v-model="d.country"><option v-for="p in CUSTOM_COUNTRIES" :key="p">{{ p }}</option></select></label>
      <label class="field-label">Estilo<select v-model="d.style"><option v-for="e in STYLE_NAMES" :key="e">{{ e }}</option></select></label>
      <p class="step-note" style="margin:2px 0 0">{{ estilos[d.style]!.txt }}</p>
      <p class="step-note" style="margin:6px 0 0">Empieza con <b>50 de nivel</b> y <b>50 de fama</b>.</p>
    </div>
  </div>
  <template v-if="creados.length">
    <div class="field-label" style="margin-top:12px">Creados por ti</div>
    <div class="un-people"><span v-for="c in creados" :key="c.cid" class="un-p"><img v-if="c.photo" class="nf-mini" :src="c.photo" alt="">{{ c.name }} <small>{{ c.country }}</small></span></div>
  </template>
  <div class="modal-actions"><button class="btn" @click="openSettings">Volver</button><button class="btn primary" @click="anadir">Añadir</button></div>
</template>
