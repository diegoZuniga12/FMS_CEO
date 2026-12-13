<script setup lang="ts">
import { INTL, ldef } from '../../juego/datos/constantes.js'
import { eventsByDay, fmsDays, gapClass, gapsFor, projectedHypeLoss } from '../../juego/simulacion/calendario.js'
import { isPC, PC_TAB } from '../../pantallas/pc.js'
import { temporada, useJuego } from '../../vue/juego'
import type { EventoFms, PorDia } from './calendario'
import ListaDistancias from './ListaDistancias.vue'
import Panel from '../mundo/Panel.vue'

/** Días entre un evento FMS y el siguiente, y el hype que se perdería por dejarlos muy separados. */
const DIAS_DE_MAS = 21
const abierto = PC_TAB as { gaps?: boolean }

function colorDe(perdida: number): string {
  if (perdida > 40) return 'var(--mal)'
  return perdida > 15 ? 'var(--aviso)' : 'var(--bien)'
}

const v = useJuego(() => {
  const s = temporada()
  const porDia = eventsByDay(s) as PorDia<EventoFms>
  const dias = fmsDays(s) as number[]
  const distancias = gapsFor(s, null) as number[]
  const perdida = Math.round(projectedHypeLoss(s, null))
  const nombre = (dia: number): string => {
    const e = porDia[dia]
    if (!e) return ''
    return e.key === INTL.key ? 'INTL' : `${ldef(e.key)!.short} J${e.j}`
  }
  return {
    enPC: isPC(),
    hay: s.activeKeys.some((k) => s.leagues[k]!.dates.length),
    perdida, color: colorDe(perdida),
    largas: distancias.filter((d) => d > DIAS_DE_MAS).length,
    tramos: distancias.map((d, i) => ({ clase: gapClass(d) as string, texto: `${i === 0 ? 'Inicio' : nombre(dias[i - 1]!)}→${nombre(dias[i]!)}: ${d}d` })),
    abierto: !!abierto.gaps,
  }
})

function recordar(e: Event): void {
  abierto.gaps = (e.target as HTMLDetailsElement).open
}
</script>

<template>
  <Panel v-if="v.hay" titulo="Distancia entre eventos">
      <div class="pc-riesgo"><span class="step-note">Hype en riesgo por liga: <b :style="`color:${v.color}`">−{{ v.perdida }}</b></span></div>
      <p class="step-note" style="margin:2px 0 6px">El hype se gana y se pierde en grupo: cuenta la distancia entre cualquier evento FMS, así que tener varias ligas bien repartidas mantiene el hype de todas.</p>
      <details v-if="v.enPC" class="pc-gaps" :open="v.abierto" @toggle="recordar">
        <summary>Ver las {{ v.tramos.length }} distancias · <span v-if="v.largas" class="neg-v">{{ v.largas }} de más de 21 días</span><span v-else class="pos-v">todas bien</span></summary>
        <ListaDistancias :tramos="v.tramos" />
      </details>
      <ListaDistancias v-else :tramos="v.tramos" />
  </Panel>
</template>
