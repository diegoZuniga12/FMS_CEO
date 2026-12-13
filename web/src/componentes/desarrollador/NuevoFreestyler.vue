<script setup lang="ts">
import { onMounted, reactive, useTemplateRef } from 'vue'
import { LEAGUES } from '../../juego/datos/constantes.js'
import { devCrearFreestyler } from '../../juego/nucleo/modo-desarrollador.js'
import { estado } from '../../vue/juego'
import { showFreestyler } from '../freestylers/ficha'
import { openDev } from './ventanas'

const enBlanco = () => ({ nombre: '', pais: '', nivel: 70, fama: 60, hype: 50, leyenda: false })
const d = reactive(enBlanco())

const paises = [...new Set([...LEAGUES.flatMap((l) => l.countries as string[]), ...estado().freestylers.map((f) => f.country)])]
  .sort((a, b) => a.localeCompare(b, 'es'))

const nombre = useTemplateRef<HTMLInputElement>('nombre')
onMounted(() => nombre.value?.focus())

function crear(otro: boolean): void {
  const id = devCrearFreestyler({ ...d }) as string | null
  if (!id) return
  if (!otro) {
    showFreestyler(id)
    return
  }
  Object.assign(d, enBlanco(), { pais: d.pais })
  nombre.value?.focus()
}
</script>

<template>
  <h3>Añadir freestyler</h3>
  <label class="field-label" for="nf_name">Nombre</label>
  <div class="formrow"><input id="nf_name" ref="nombre" v-model="d.nombre" maxlength="40" placeholder="Nombre artístico"></div>
  <label class="field-label" for="nf_country">País</label>
  <div class="formrow"><input id="nf_country" v-model="d.pais" list="nf_countries" placeholder="Elige o escribe un país"><datalist id="nf_countries"><option v-for="p in paises" :key="p" :value="p"></option></datalist></div>
  <div class="formrow"><label class="dev-field">Nivel<input v-model="d.nivel" type="number" min="1" max="99"></label><label class="dev-field">Fama<input v-model="d.fama" type="number" min="1" max="99"></label><label class="dev-field">Hype<input v-model="d.hype" type="number" min="1" max="99"></label></div>
  <label class="dev-check"><input v-model="d.leyenda" type="checkbox"> Leyenda (oculto)</label>
  <p class="step-note">La foto se sube después desde su ficha. Para que salga por defecto en una liga, usa un país de esa liga (Caribe acepta "Caribe", Venezuela, Cuba, Puerto Rico, República Dominicana y Panamá).</p>
  <div class="modal-actions"><button class="btn" @click="openDev">Volver</button><button class="btn" @click="crear(true)">Crear y añadir otro</button><button class="btn primary" @click="crear(false)">Crear</button></div>
</template>
