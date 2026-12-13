<script setup lang="ts">
import { reactive } from 'vue'
import { dbJdSave } from '../../juego/nucleo/base-de-datos.js'
import { CUSTOM_COUNTRIES } from '../../juego/nucleo/competidores-propios.js'
import { dbJdDelete } from '../../pantallas/base-de-datos.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { estado } from '../../vue/juego'
import SubirFoto from '../comunes/SubirFoto.vue'
import { Texto } from '../comunes/Texto'
import DosEstilos from './DosEstilos.vue'

const props = defineProps<{ jid: string; nombre: string }>()

// el borrador vive en state.ui.dbJ, que es de donde guarda dbJdSave()
const d = reactive(estado().ui.dbJ)
const esNuevo = props.jid === 'new'
const paises = [...new Set([...CUSTOM_COUNTRIES, d.country as string])]

function cancelar(): void {
  estado().ui.dbJ = null
  closeModal()
}
</script>

<template>
  <h3><Texto v-if="esNuevo" t="➕ Crear jurado" /><template v-else><Texto t="⚖️" /> {{ nombre }}</template></h3>
  <div class="nf-wrap">
    <SubirFoto v-model="d.photo" />
    <div class="nf-fields">
      <label class="field-label">Nombre<input v-model="d.name" maxlength="30" placeholder="Nombre del jurado"></label>
      <label class="field-label">Nacionalidad<select v-model="d.country"><option v-for="p in paises" :key="p">{{ p }}</option></select></label>
      <span class="field-label">Estilos que más le gustan</span><DosEstilos :elegidos="d.likes" />
      <label class="field-label">Salario por temporada (€)<input v-model.number="d.cost" type="number" min="0" max="50000" step="100"></label>
      <p class="step-note" style="margin:4px 0 0">Los jurados de fuera del país de la liga cuestan 100 € más (viajes).</p>
    </div>
  </div>
  <div class="modal-actions">
    <button v-if="!esNuevo" class="btn danger" @click="dbJdDelete(jid)"><Texto t="🗑️ Borrar" /></button>
    <span class="top-spacer"></span><button class="btn" @click="cancelar">Cancelar</button><button class="btn primary" @click="dbJdSave()">{{ esNuevo ? 'Crear' : 'Guardar' }}</button>
  </div>
</template>
