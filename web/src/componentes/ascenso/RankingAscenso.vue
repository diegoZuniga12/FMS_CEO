<script setup lang="ts">
import { ref } from 'vue'
import { ascOf } from '../../juego/competiciones/ascenso.js'
import { natKeys } from '../../juego/datos/constantes.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { temporada } from '../../vue/juego'
import BotonLiga from '../comunes/BotonLiga.vue'
import { Texto } from '../comunes/Texto'
import AscensoUnder from './AscensoUnder.vue'
import TablaRanking from './TablaRanking.vue'

/** Quién va camino de ascender a cada liga, con detalle. */
const props = defineProps<{ clave: string }>()

const elegida = ref(props.clave)

const s = temporada()
const { mode, vom } = ascOf(s) as { mode: string; vom: boolean }
const under = mode === 'under'
const ligas = natKeys(s) as string[]
const avisoDuelo = s.format === 'f11'
  ? 'el 2º jugará contra el 10º y el 3º contra el 9º de la liga.'
  : 'el 2º jugará el play off contra el 8º de la liga.'
</script>

<template>
  <h3><Texto :t="`⬆️ ${under ? 'FMS Under' : 'Ranking de ascenso'} ${s.year}`" /></h3>
  <div class="hs-tabs"><BotonLiga v-for="k in ligas" :key="k" :clave="k" :elegida="k === elegida" @click="elegida = k" /></div>
  <component :is="under ? AscensoUnder : TablaRanking" :key="elegida" :clave="elegida" />
  <p v-if="vom" class="step-note" style="margin-top:8px"><Texto :t="`⚔️ Vida o muerte activado: ${avisoDuelo}`" /></p>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Cerrar</button></div>
</template>
