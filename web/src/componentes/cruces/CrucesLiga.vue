<script setup lang="ts">
import { autoFillPairs, clearPairs, confirmRound, draftOf, pairNoFit, removePair, tapPair } from '../../juego/simulacion/cruces-a-mano.js'
import { pairKey, playedPairsOf, solveRounds } from '../../juego/simulacion/enfrentamientos.js'
import { nJ } from '../../juego/simulacion/ligas.js'
import { nombreInteres } from '../../mundo/cruces'
import { freestyler, temporada } from '../../vue/juego'
import { useMundo } from '../../vue/mundo'
import AccionesCruces from './AccionesCruces.vue'
import CrucesElegidos from './CrucesElegidos.vue'
import FichaCruce from './FichaCruce.vue'
import { interesEn } from './interes'
import ResumenCartel from './ResumenCartel.vue'

interface Borrador { pairs: [string, string][]; sel: string | null }

/** Elegir quién se enfrenta en la próxima jornada: los cruces puestos arriba y, debajo, los que siguen sin rival. */
const props = defineProps<{ clave: string }>()

const v = useMundo((c) => {
  const { clave } = props
  const L = temporada().leagues[clave]!
  const { pairs, sel } = draftOf(clave) as Borrador
  const jugados = playedPairsOf(L) as Set<string>
  const puestos = new Set(pairs.flat())
  const libres = L.competitors.filter((id) => !puestos.has(id)).map((id) => {
    const rival = sel && sel !== id ? sel : null
    const repetido = !!rival && jugados.has(pairKey(rival, id))
    // aún no se han enfrentado, pero no cuadra con el resto de cruces
    const noCuadra: boolean = !!rival && !repetido && pairNoFit(clave, () => !solveRounds(L.competitors, jugados, [...pairs, [rival, id]], nJ(clave) - L.played), [rival, id, pairs])
    const interes = rival && !repetido ? interesEn(c, clave, rival, id).total : 0
    return { id, interes, dato: rival ? `Interés ${interes}, ${nombreInteres(interes).toLowerCase()}` : sel === id ? 'Busca rival' : `Nivel ${freestyler(id).nivel}`, elegido: sel === id, repetido, noCuadra }
  })
  const mejor = Math.max(...libres.filter((f) => !f.repetido && !f.noCuadra).map((f) => f.interes))
  const hacenFalta = L.competitors.length / 2
  return {
    libres: libres.map(({ interes, ...f }) => (interes > 0 && interes === mejor && !f.noCuadra ? { ...f, mejor: true, dato: `Interés ${interes}, el mejor` } : f)), hacenFalta,
    parejas: [...pairs],
    guia: pairs.length === hacenFalta ? 'Todos tienen rival.' : sel ? `Toca al rival de ${freestyler(sel).name}.` : pairs.length ? 'Toca a otros dos.' : 'Toca a dos freestylers para enfrentarlos.',
  }
})
</script>

<template>
  <p class="cruces-guia"><b>{{ v.parejas.length }}/{{ v.hacenFalta }}</b> {{ v.guia }}<ResumenCartel v-if="v.parejas.length" :clave="clave" :parejas="v.parejas" /></p>
  <div v-if="v.parejas.length" class="matches-grid"><CrucesElegidos :clave="clave" :parejas="v.parejas" @deshacer="(i) => removePair(clave, i)" /></div>
  <div v-if="v.libres.length" class="cruces-libres"><FichaCruce v-for="f in v.libres" :key="f.id" v-bind="f" @tocar="tapPair(clave, f.id)" /></div>
  <AccionesCruces :empezado="v.parejas.length > 0" :listo="v.parejas.length === v.hacenFalta" @sortear="autoFillPairs(clave)" @vaciar="clearPairs(clave)" @confirmar="confirmRound(clave)"><slot></slot></AccionesCruces>
</template>
