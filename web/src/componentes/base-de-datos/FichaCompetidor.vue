<script setup lang="ts">
import { reactive } from 'vue'
import { RB_LOGO } from '../../juego/datos/constantes.js'
import { STYLES, STYLE_NAMES } from '../../juego/datos/estilos.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { dbRestore, dbSave } from '../../juego/nucleo/base-de-datos.js'
import { CUSTOM_COUNTRIES } from '../../juego/nucleo/competidores-propios.js'
import { flagOf } from '../../juego/redes/textos.js'
import { dbDelete } from '../../pantallas/base-de-datos.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'
import type { Competidor } from '../../tipos'
import Avatar from '../comunes/Avatar.vue'
import SubirFoto from '../comunes/SubirFoto.vue'
import { Texto } from '../comunes/Texto'
import TambienJurado from './TambienJurado.vue'

const props = defineProps<{ f: Competidor }>()

const BARRAS = [['nivel', 'Nivel', '#ff2436'], ['fama', 'Fama', '#EFCB5E']] as const

// el borrador vive en state.ui.dbE, que es de donde guarda dbSave()
const d = reactive(estado().ui.dbE)
const esNuevo = props.f.key === 'new'
const paises = [...new Set([...CUSTOM_COUNTRIES, props.f.country])]
const monster = (EXTRA_IMG as Record<string, string>).u_mfu
const estilos = STYLES as Record<string, { txt: string }>

function cancelar(): void {
  estado().ui.dbE = null
  closeModal()
}
</script>

<template>
  <h3><Texto v-if="esNuevo" t="➕ Añadir competidor" /><template v-else><Texto t="✏️" /> {{ f.name }}</template></h3>
  <div class="nf-wrap">
    <SubirFoto v-if="f.custom" v-model="d.photo" />
    <div v-else class="nf-photo locked"><Avatar :de="{ name: d.name || '?', country: d.country, photo: d.photo }" :tam="120" :letra="40" style="width:100%;height:100%;border-radius:14px" /></div>
    <div class="nf-fields">
      <template v-if="f.custom">
        <label class="field-label">Nombre (aka)<input id="db_name" v-model="d.name" maxlength="30" placeholder="Nombre del freestyler"></label>
        <label class="field-label">Nacionalidad<select v-model="d.country"><option v-for="p in paises" :key="p">{{ p }}</option></select></label>
      </template>
      <div v-else class="field-label">Nombre<div class="ed-lock">{{ f.name }} <small><Texto :t="flagOf(f.country)" imagenes /> {{ f.country }} · <Texto t="🔒" /></small></div></div>
      <div class="ed-sls">
        <label v-for="[clave, nombre, color] in BARRAS" :key="clave" class="ed-sl"><span>{{ nombre }}</span><input v-model.number="d[clave]" type="range" min="1" max="99" :style="`accent-color:${color}`"><b>{{ d[clave] }}</b></label>
      </div>
      <label class="field-label">Estilo<select v-model="d.style"><option v-for="st in STYLE_NAMES" :key="st">{{ st }}</option></select></label>
      <p class="step-note" style="margin:2px 0 0">{{ estilos[d.style]!.txt }}</p>
      <div class="db-flags">
        <label><input v-model="d.mfu" type="checkbox"> <img v-if="monster" class="db-flag-ic" :src="monster" alt=""> Monster</label>
        <label><input v-model="d.rb" type="checkbox"> <img class="db-flag-ic" :src="RB_LOGO" alt=""> Red Bull</label>
      </div>
      <p v-if="!f.custom && f.edited && f.base" class="step-note" style="margin:6px 0 0">Original: nivel {{ f.base.nivel }} · fama {{ f.base.fama }} · {{ f.base.style }}{{ f.base.mfu ? ' · Monster' : '' }} · Red Bull</p>
      <TambienJurado v-if="!esNuevo" :nombre="f.name" :borrador="d" />
    </div>
  </div>
  <div class="modal-actions">
    <button v-if="f.custom && !esNuevo" class="btn danger" @click="dbDelete(f.cid)"><Texto t="🗑️ Borrar" /></button>
    <button v-if="!f.custom && f.edited" class="btn" @click="dbRestore(f.name)">↺ Restaurar original</button>
    <span class="top-spacer"></span><button class="btn" @click="cancelar">Cancelar</button><button class="btn primary" @click="dbSave()">{{ esNuevo ? 'Añadir' : 'Guardar' }}</button>
  </div>
</template>
