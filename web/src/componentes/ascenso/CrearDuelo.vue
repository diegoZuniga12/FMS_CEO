<script setup lang="ts">
import { ascCandOk, poSaveManual } from '../../juego/competiciones/ascenso.js'
import { fMatch, ldef } from '../../juego/datos/constantes.js'
import { foreignLocked, isForeignTo } from '../../juego/nucleo/partida.js'
import { isWSF } from '../../juego/simulacion/ligas.js'
import { closeModal, render } from '../../pantallas/nucleo/interfaz.js'
import { estado, freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ clave: string }>()

const MAX_ASPIRANTES = 40

// el borrador vive en state.ui.poM, que es de donde guarda poSaveManual()
const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const { a, b, q } = estado().ui.poM ?? { a: null, b: null, q: '' }
  const aspirantes = estado().freestylers
    .filter((f) => ascCandOk(s, props.clave, f.id) && !(foreignLocked() && isForeignTo(props.clave, f)) && fMatch(f, q.toLowerCase()))
    .sort((x, y) => y.fama - x.fama)
    .slice(0, MAX_ASPIRANTES)
  return { a, b, q, plantilla: L.competitors.filter((id) => id !== L.ascUp).map(freestyler), aspirantes }
})

function anotar(cambios: { a?: string; b?: string; q?: string }): void {
  Object.assign(estado().ui.poM, cambios)
  render()
}

function cancelar(): void {
  estado().ui.poM = null
  closeModal()
}
</script>

<template>
  <h3><Texto t="⚔️ Vida o muerte" /> · {{ ldef(clave)!.name }}</h3>
  <p class="step-note">Elige quién de tu line up se juega el sitio y contra quién. El play off es la primera batalla de la J1{{ isWSF(clave) ? ' y cuenta como su batalla de extraplayer' : ' (como una exhibición)' }}: si gana el de fuera, entra en la liga en su lugar.</p>
  <div class="field-label" style="margin-top:8px">De tu line up</div>
  <div class="po-chips"><button v-for="f in v.plantilla" :key="f.id" :class="['pair-chip', { sel: f.id === v.a }]" @click="anotar({ a: f.id })"><Avatar :de="f" :tam="22" /><span>{{ f.name }}</span></button></div>
  <div class="field-label" style="margin-top:10px">Aspirante</div>
  <input id="poQ" class="ex-q" placeholder="Buscar por nombre o país" :value="v.q" @input="anotar({ q: ($event.target as HTMLInputElement).value })">
  <div class="pick-grid uq-grid">
    <div v-for="f in v.aspirantes" :key="f.id" :class="['pick-item', { checked: f.id === v.b }]" @click="anotar({ b: f.id })">
      <Avatar :de="f" :tam="32" :letra="15" />
      <div style="min-width:0;"><div class="pname">{{ f.name }}</div><EtiquetaEstilo :de="f" /><div class="pcountry">{{ f.country }}</div></div>
      <div class="pick-stats">Nivel <b>{{ f.nivel }}</b><br>Fama <b>{{ f.fama }}</b></div>
    </div>
  </div>
  <div class="modal-actions"><button class="btn" @click="cancelar">Cancelar</button><button class="btn primary" :disabled="!v.a || !v.b" @click="poSaveManual(clave)">Crear Vida o muerte</button></div>
</template>
