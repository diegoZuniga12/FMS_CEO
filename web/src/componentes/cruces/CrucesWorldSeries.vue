<script setup lang="ts">
import { SEDES } from '../../juego/competiciones/red-bull.js'
import { wsAuto, wsClear, wsConfirm, wsDraft, wsFeasible, wsNeed, wsRemovePair, wsSede, wsState, wsTap } from '../../juego/competiciones/world-series.js'
import { isWS } from '../../juego/datos/constantes.js'
import { pairNoFit } from '../../juego/simulacion/cruces-a-mano.js'
import { pairKey } from '../../juego/simulacion/enfrentamientos.js'
import type { Liga } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import CrucesElegidos from './CrucesElegidos.vue'
import ElegirExtraplayer from './ElegirExtraplayer.vue'
import FichaCruce from './FichaCruce.vue'
import HuecoExtraplayer from './HuecoExtraplayer.vue'
import type { BorradorWs } from './world-series'

/** Cruces con el formato de las World Series: dos batallas por competidor y dos extraplayers. */
const props = defineProps<{ clave: string; jornada: number; dia: string }>()

const BATALLAS = 9
const conSede = isWS(props.clave)

/** ¿Ya se ha enfrentado al elegido? O, si se busca rival para un extraplayer, ¿ya ha tenido uno? */
function estaRepetido(L: Liga, d: BorradorWs, id: string): boolean {
  const { used, ep } = wsState(L) as { used: Set<string>; ep: Set<string> }
  if (d.slot != null) return ep.has(id)
  if (!d.sel || d.sel === id) return false
  const cruce = pairKey(d.sel, id)
  return used.has(cruce) || d.pairs.some(([a, b]) => pairKey(a, b) === cruce)
}

/** El cruce es nuevo, pero dejaría sin solución el resto de la temporada. */
function noCuadra(L: Liga, d: BorradorWs, id: string): boolean {
  const { clave } = props
  const conExtra = d.eps.map((e) => e.c).filter(Boolean)
  if (d.slot == null) {
    return !!d.sel && d.sel !== id && pairNoFit(clave, () => !wsFeasible(L, [...d.pairs, [d.sel, id]], conExtra), [d.sel, id, d.pairs, conExtra])
  }
  if (d.eps.some((e, i) => i !== d.slot && e.c === id)) return false
  return pairNoFit(clave, () => !wsFeasible(L, d.pairs, d.eps.map((e, i) => (i === d.slot ? id : e.c)).filter(Boolean)), ['ep', d.slot, id, d.pairs, conExtra])
}

const v = useJuego(() => {
  const L = temporada().leagues[props.clave]!
  const d = wsDraft(props.clave) as BorradorWs
  const libres = L.competitors.map((id) => ({ id, faltan: wsNeed(L, d, id) as number })).filter((f) => f.faltan > 0).map(({ id, faltan }) => {
    const repetido = estaRepetido(L, d, id)
    return { id, dato: `${faltan}/2`, elegido: d.sel === id, repetido, noCuadra: !repetido && noCuadra(L, d, id) }
  })
  const extrasListos = d.eps.filter((e) => e.c && e.x).length
  return {
    libres, extrasListos,
    parejas: [...d.pairs],
    sede: d.sede ?? null,
    hueco: d.slot,
    extras: d.eps.map((e) => ({ ...e })),
    empezado: d.pairs.length > 0 || d.eps.some((e) => e.c || e.x),
    listo: d.pairs.length === BATALLAS && extrasListos === d.eps.length && (!conSede || !!d.sede),
  }
})
</script>

<template>
  <div class="pair-editor">
    <div class="step-head" style="margin-bottom:6px;"><h3>Cruces de la jornada {{ jornada }}</h3><span class="counter"><span class="n">{{ v.parejas.length }}</span>/{{ BATALLAS }} · <span class="n">{{ v.extrasListos }}</span>/2 EP</span></div>
    <p class="step-note" style="margin-bottom:10px;">{{ dia }}. Cada competidor hace 2 batallas por jornada. Toca dos para enfrentarlos; además hay 2 batallas contra extraplayers.</p>
    <template v-if="conSede">
      <div class="field-label" style="margin-top:4px">País de la jornada (los de ese país juegan como locales)</div>
      <div class="ws-sedes"><button v-for="pais in SEDES" :key="pais" :class="['seg', { on: v.sede === pais }]" @click="wsSede(clave, pais)">{{ pais }}</button></div>
    </template>
    <div class="pair-free" style="margin-top:10px">
      <FichaCruce v-for="f in v.libres" :key="f.id" v-bind="f" @tocar="wsTap(clave, f.id)" />
      <span v-if="!v.libres.length" class="step-note">Todos tienen sus 2 batallas.</span>
    </div>
    <div class="ws-eps"><HuecoExtraplayer v-for="(e, i) in v.extras" :key="i" :clave="clave" :i="i" :competidor="e.c" :extra="e.x" :activo="v.hueco === i" /></div>
    <ElegirExtraplayer v-if="v.hueco != null" :clave="clave" :n="v.hueco + 1" :elegido="v.extras[v.hueco]?.x ?? null" />
    <CrucesElegidos
      :parejas="v.parejas" :empezado="v.empezado" :listo="v.listo"
      @deshacer="(i) => wsRemovePair(clave, i)" @sortear="wsAuto(clave)" @vaciar="wsClear(clave)" @confirmar="wsConfirm(clave)"
    />
  </div>
</template>
