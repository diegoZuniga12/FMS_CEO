<script setup lang="ts">
import { fuOn } from '../../juego/competiciones/ascenso.js'
import { INTL, isWS, ldef } from '../../juego/datos/constantes.js'
import { autoCalendar, clearSchedule } from '../../juego/simulacion/calendario.js'
import { elegirLiga, ligaElegida } from '../../juego/simulacion/fechas-a-mano.js'
import { nJ } from '../../juego/simulacion/ligas.js'
import type { Temporada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'

/** En pretemporada: a qué liga se le ponen fechas y cuántas lleva cada una. */
function ligaDe(s: Temporada, clave: string) {
  const conUnder = fuOn(s) && !isWS(clave)
  const L = s.leagues[clave]!
  return {
    clave,
    nombre: ldef(clave)!.short as string,
    puestas: L.dates.length + (conUnder && L.fuDate != null ? 1 : 0),
    total: nJ(clave) + (conUnder ? 1 : 0),
  }
}

const v = useJuego(() => {
  const s = temporada()
  const intl = { clave: INTL.key, nombre: 'INTL', puestas: s.intl.date != null ? 1 : 0, total: 1 }
  return { elegida: ligaElegida(s) as string, ligas: [...s.activeKeys.map((k) => ligaDe(s, k)), ...(s.intlEnabled ? [intl] : [])] }
})
</script>

<template>
  <div class="cal-tools">
    <button v-for="l in v.ligas" :key="l.clave" :class="['cal-tool', { sel: v.elegida === l.clave }]" :aria-pressed="v.elegida === l.clave" @click="elegirLiga(l.clave)"><LogoLiga :clave="l.clave" />{{ l.nombre }}<span :class="['cnt', { full: l.puestas === l.total }]">{{ l.puestas }}/{{ l.total }}</span></button>
    <span class="top-spacer"></span>
    <button class="btn small primary" title="Pone todas las fechas automáticamente" @click="autoCalendar()"><Texto t="⚡ Automático" /></button>
    <button class="btn small danger" @click="clearSchedule()">Vaciar</button>
  </div>
</template>
