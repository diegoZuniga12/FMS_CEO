<script setup lang="ts">
import { poActiveP, poList } from '../../juego/competiciones/ascenso.js'
import { INTL, ldef } from '../../juego/datos/constantes.js'
import type { RevelacionLineUp, VidaOMuerte } from '../../tipos'
import { freestyler, temporada } from '../../vue/juego'
import FichaLineUp from './FichaLineUp.vue'
import { useRevelado } from './muro'
import VentanaRedes from './VentanaRedes.vue'
import { veredictoLineUp } from './veredictos'

/** Se anuncia la plantilla de una liga, del menos famoso al más famoso, y la comunidad opina. */
const { clave, lu, yaVisto } = defineProps<{ clave: string; lu: RevelacionLineUp; yaVisto: boolean }>()

const PAUSA = 650
const CABEN_EN_TRES_COLUMNAS = 10

const s = temporada()
const def = ldef(clave)!
const internacional = clave === INTL.key
const duelos: VidaOMuerte[] = internacional ? [] : poList(s.leagues[clave]!).filter(poActiveP)

const fichas = lu.order.map((id) => {
  const duelo = duelos.find((p) => p.a === id)
  return { quien: freestyler(id), rival: duelo?.b ? freestyler(duelo.b) : null }
})

const { muro, vistas, completo, revelarTodo } = useRevelado({ fichas: fichas.length, tuits: lu.tweets, pausa: PAUSA, yaVisto })
</script>

<template>
  <VentanaRedes
    :clave="clave" :titulo="`Line up · ${def.name} ${s.year}`" :etiqueta="`${(def.short || def.name).replace(/\s+/g, '')}LineUp`"
    :muro="muro" :completo="completo" :veredicto="completo ? veredictoLineUp(lu.delta, internacional) : null" @todo="revelarTodo"
  >
    <div :class="['lu-grid', { c4: fichas.length > CABEN_EN_TRES_COLUMNAS }]">
      <FichaLineUp v-for="(f, i) in fichas" :key="f.quien.id" :class="{ on: i < vistas }" :de="f.quien" :rival="f.rival" />
    </div>
  </VentanaRedes>
</template>
