<script setup lang="ts">
import { nrm } from '../../juego/datos/constantes.js'
import { STYLE_NAMES } from '../../juego/datos/estilos.js'
import { builtinJudge, customJD } from '../../juego/nucleo/base-de-datos.js'
import { dineroCorto } from '../../vue/dinero'
import { jdLikesTxt } from '../../juego/staff/jurados.js'
import type { Staff } from '../../tipos'
import { Texto } from '../comunes/Texto'
import DosEstilos from './DosEstilos.vue'

/** Parte de la ficha de un competidor que también lo hace jurado. */
interface Borrador { style: string; jd?: boolean; jdLikes?: string[]; jdCost?: number }

const props = defineProps<{ nombre: string; borrador: Borrador }>()

const delJuego = builtinJudge(props.nombre)
const d = props.borrador

if (!delJuego && d.jd == null) {
  const propio = (customJD() as Staff[]).find((x) => x.fs && nrm(x.name) === nrm(props.nombre))
  d.jd = !!propio
  const gustos = propio?.likes ?? [d.style, STYLE_NAMES.find((x) => x !== d.style)!]
  d.jdLikes = [gustos[0]!, gustos[1] ?? gustos[0]!] // si solo le gusta uno, se enseña repetido
  d.jdCost = propio?.cost ?? 500
}
</script>

<template>
  <div v-if="delJuego" class="db-jd on"><b><Texto t="⚖️ Jurado del juego" /></b><small>Le gustan {{ jdLikesTxt(delJuego) }} · {{ dineroCorto(delJuego.cost) }}</small></div>
  <div v-else :class="['db-jd', { on: d.jd }]">
    <label class="db-jd-chk"><input v-model="d.jd" type="checkbox"> <b><Texto t="⚖️ También es jurado" /></b></label>
    <div v-if="d.jd && d.jdLikes" class="db-jd-f">
      <span class="field-label">Estilos que más le gustan</span><DosEstilos :elegidos="d.jdLikes" />
      <label class="field-label">Salario por temporada (€)<input v-model.number="d.jdCost" type="number" min="0" max="50000" step="100"></label>
      <small class="step-note">Mientras sea jurado de una liga no podrá competir esa temporada.</small>
    </div>
  </div>
</template>
