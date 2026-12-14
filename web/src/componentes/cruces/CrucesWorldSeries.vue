<script setup lang="ts">
import { SEDES } from '../../juego/competiciones/red-bull.js'
import { wsAuto, wsClear, wsConfirm, wsDraft, wsFeasible, wsNeed, wsRemovePair, wsSede, wsState, wsTap } from '../../juego/competiciones/world-series.js'
import { isWS } from '../../juego/datos/constantes.js'
import { pairNoFit } from '../../juego/simulacion/cruces-a-mano.js'
import { pairKey } from '../../juego/simulacion/enfrentamientos.js'
import type { Liga } from '../../tipos'
import { freestyler, temporada } from '../../vue/juego'
import { useMundo } from '../../vue/mundo'
import AccionesCruces from './AccionesCruces.vue'
import CrucesElegidos from './CrucesElegidos.vue'
import FichaCruce from './FichaCruce.vue'
import HuecoExtraplayer from './HuecoExtraplayer.vue'
import { interesEn } from './interes'
import ResumenCartel from './ResumenCartel.vue'
import type { BorradorWs } from './world-series'

/** Cruces con el formato de las World Series: dos batallas por competidor y dos extraplayers. */
const props = defineProps<{ clave: string }>()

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

function guiaDe(d: BorradorWs, listo: boolean): string {
  if (listo) return 'Completa.'
  if (d.slot != null && !d.eps[d.slot]!.c) return `Toca a quien se enfrentará al extraplayer ${d.slot + 1}.`
  if (d.sel) return `Toca al rival de ${freestyler(d.sel).name}.`
  if (conSede && !d.sede) return d.pairs.length ? 'Falta el país.' : 'Elige el país y dos batallas para cada uno.'
  return d.pairs.length === BATALLAS ? 'Faltan los extraplayers.' : 'Dos batallas para cada uno.'
}

function elegirSede(e: Event): void {
  wsSede(props.clave, (e.target as HTMLSelectElement).value)
}

const v = useMundo((c) => {
  const L = temporada().leagues[props.clave]!
  const d = wsDraft(props.clave) as BorradorWs
  const libres = L.competitors.map((id) => ({ id, faltan: wsNeed(L, d, id) as number })).filter((f) => f.faltan > 0).map(({ id, faltan }) => {
    const repetido = estaRepetido(L, d, id)
    const rival = d.slot == null && d.sel && d.sel !== id && !repetido ? d.sel : null
    return { id, dato: rival ? `Interés ${interesEn(c, props.clave, rival, id).total}` : `Le ${faltan === 1 ? 'falta 1' : 'faltan 2'}`, elegido: d.sel === id, repetido, noCuadra: !repetido && noCuadra(L, d, id) }
  })
  const extrasListos = d.eps.filter((e) => e.c && e.x).length
  const listo = d.pairs.length === BATALLAS && extrasListos === d.eps.length && (!conSede || !!d.sede)
  return {
    libres, listo,
    guia: guiaDe(d, listo),
    parejas: [...d.pairs],
    sede: d.sede ?? null,
    hueco: d.slot,
    extras: d.eps.map((e) => ({ ...e })),
    empezado: d.pairs.length > 0 || d.eps.some((e) => e.c || e.x),
  }
})
</script>

<template>
  <p class="cruces-guia"><b>{{ v.parejas.length }}/{{ BATALLAS }}</b> {{ v.guia }}<ResumenCartel v-if="v.parejas.length" :clave="clave" :parejas="v.parejas" /><select v-if="conSede" :value="v.sede ?? ''" aria-label="País de la jornada" title="Los de ese país juegan como locales" @change="elegirSede"><option value="" disabled>País sede</option><option v-for="pais in SEDES" :key="pais">{{ pais }}</option></select></p>
  <div v-if="v.parejas.length" class="matches-grid muchas"><CrucesElegidos corto :clave="clave" :parejas="v.parejas" @deshacer="(i) => wsRemovePair(clave, i)" /></div>
  <div v-if="v.libres.length" class="cruces-libres muchas"><FichaCruce v-for="f in v.libres" :key="f.id" v-bind="f" @tocar="wsTap(clave, f.id)" /></div>
  <div class="cruces-extras"><HuecoExtraplayer v-for="(e, i) in v.extras" :key="i" :clave="clave" :i="i" :competidor="e.c" :extra="e.x" :activo="v.hueco === i" :fijo="!!e.po" /></div>
  <AccionesCruces :empezado="v.empezado" :listo="v.listo" @sortear="wsAuto(clave)" @vaciar="wsClear(clave)" @confirmar="wsConfirm(clave)"><slot></slot></AccionesCruces>
</template>
