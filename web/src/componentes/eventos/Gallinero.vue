<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { gallPlan, uqGallinero } from '../../juego/eventos/gallinero.js'
import { fmtDay, money } from '../../juego/nucleo/fechas.js'
import type { EventoUnico } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import ParrafoRico from '../comunes/ParrafoRico.vue'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'
import { negrita, parrafo, type Parrafo } from '../comunes/texto-rico'

/** Dos freestylers se insultan en un programa y la gente quiere verlos enfrentarse. */
const props = defineProps<{ ev: EventoUnico }>()

/** Dónde se pueden enfrentar: en su liga, en una exhibición, o ya lo han hecho. */
interface Plan { kind: 'liga' | 'ex' | 'faced'; key: string; j: number; cost: number }

const logo = (EXTRA_IMG as Record<string, string>).gallinero

function explicar(plan: Plan | null): Parrafo {
  if (!plan) return parrafo('No queda ninguna jornada para enfrentarles.')
  if (plan.kind === 'faced') return parrafo('Ya se han enfrentado esta temporada en su liga.')
  const liga = ldef(plan.key)!.name
  return plan.kind === 'liga'
    ? parrafo(`Los dos están en ${liga}: se enfrentarán en la `, negrita(`J${plan.j + 1}`), '.')
    : parrafo('Exhibición en la ', negrita(`J${plan.j + 1} de ${liga}`), ` (${money(plan.cost)}). Con el morbo, +50% de visitas.`)
}

const v = useJuego(() => {
  const plan = gallPlan(temporada(), props.ev) as Plan | null
  return {
    a: freestyler(props.ev.fid!),
    b: freestyler(props.ev.rival!),
    antetitulo: `🐓 El Gallinero · ${fmtDay(temporada().year, props.ev.day)}`,
    plan: explicar(plan),
    boton: plan && plan.kind !== 'faced' ? '¡Enfréntalos!' : 'Seguir',
  }
})
</script>

<template>
  <div class="uq gall">
    <img v-if="logo" class="gall-logo" :src="logo" alt="El Gallinero"><div class="st-kicker"><Texto :t="v.antetitulo" /></div>
    <h3 style="margin:4px 0 10px">{{ v.a.name }} y {{ v.b.name }} se insultan en directo</h3>
    <div style="display:flex;gap:10px;justify-content:center;margin:8px 0;"><Retrato etiqueta="span" class="fm-face lg" :de="v.a" /><Retrato etiqueta="span" class="fm-face lg" :de="v.b" /></div>
    <p>En el programa de El Gallinero, <b>{{ v.a.name }}</b> y <b>{{ v.b.name }}</b> han discutido y se han insultado mutuamente. La comunidad quiere verles enfrentarse en la FMS.</p>
    <ParrafoRico :de="v.plan" />
  </div>
  <div class="modal-actions"><button class="btn" @click="uqGallinero(ev.id, false)">Ignorar</button><button class="btn primary" @click="uqGallinero(ev.id, true)">{{ v.boton }}</button></div>
</template>
