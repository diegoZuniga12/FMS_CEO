<script setup lang="ts">
import { autoFillPairs, clearPairs, confirmRound, draftOf, pairNoFit, removePair, tapPair } from '../../juego/simulacion/cruces-a-mano.js'
import { pairKey, playedPairsOf, solveRounds } from '../../juego/simulacion/enfrentamientos.js'
import { nJ } from '../../juego/simulacion/ligas.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import CrucesElegidos from './CrucesElegidos.vue'
import FichaCruce from './FichaCruce.vue'

interface Borrador { pairs: [string, string][]; sel: string | null }

const props = defineProps<{ clave: string; jornada: number; dia: string }>()

const v = useJuego(() => {
  const { clave } = props
  const L = temporada().leagues[clave]!
  const { pairs, sel } = draftOf(clave) as Borrador
  const jugados = playedPairsOf(L) as Set<string>
  const puestos = new Set(pairs.flat())
  const libres = L.competitors.filter((id) => !puestos.has(id)).map((id) => {
    const rival = sel && sel !== id ? sel : null
    const repetido = !!rival && jugados.has(pairKey(rival, id))
    // aún no se han enfrentado, pero no cuadra con el resto de cruces
    const noCuadra = !!rival && !repetido && pairNoFit(clave, () => !solveRounds(L.competitors, jugados, [...pairs, [rival, id]], nJ(clave) - L.played), [rival, id, pairs])
    return { id, dato: String(freestyler(id).nivel), elegido: sel === id, repetido, noCuadra }
  })
  return { libres, parejas: [...pairs], hacenFalta: L.competitors.length / 2 }
})
</script>

<template>
  <div class="pair-editor">
    <div class="step-head" style="margin-bottom:6px;"><h3>Cruces de la jornada {{ jornada }}</h3><span class="counter"><span class="n">{{ v.parejas.length }}</span>/{{ v.hacenFalta }}</span></div>
    <p class="step-note" style="margin-bottom:10px;">{{ dia }}. Toca dos freestylers para enfrentarlos. Los que ya se han enfrentado esta temporada no se pueden repetir.</p>
    <div class="pair-free">
      <FichaCruce v-for="f in v.libres" :key="f.id" v-bind="f" :aria-disabled="f.repetido || undefined" @tocar="tapPair(clave, f.id)" />
      <span v-if="!v.libres.length" class="step-note">Todos emparejados.</span>
    </div>
    <CrucesElegidos
      :parejas="v.parejas" :empezado="v.parejas.length > 0" :listo="v.parejas.length === v.hacenFalta"
      @deshacer="(i) => removePair(clave, i)" @sortear="autoFillPairs(clave)" @vaciar="clearPairs(clave)" @confirmar="confirmRound(clave)"
    />
  </div>
</template>
