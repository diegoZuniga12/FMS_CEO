<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { venueName } from '../../juego/simulacion/sedes.js'
import type { RevelacionCruces } from '../../tipos'
import { temporada } from '../../vue/juego'
import LadoCruce from './LadoCruce.vue'
import { useRevelado } from './muro'
import VentanaRedes from './VentanaRedes.vue'
import { veredictoCruces } from './veredictos'

/** Se anuncian los enfrentamientos de una jornada y la comunidad opina. */
const { clave, j, pv, yaVisto } = defineProps<{ clave: string; j: number; pv: RevelacionCruces; yaVisto: boolean }>()

const PAUSA = 750

const def = ldef(clave)!
const sede: string | null = venueName(temporada().leagues[clave]!, j)
const titulo = `Enfrentamientos · ${def.name} J${j + 1}${sede ? ` · FMS ${sede}` : ''}`

const { muro, vistas, completo, revelarTodo } = useRevelado({ fichas: pv.items.length, tuits: pv.tweets, pausa: PAUSA, yaVisto })
</script>

<template>
  <VentanaRedes
    :clave="clave" :titulo="titulo" :etiqueta="`${(def.short || def.name).replace(/\s+/g, '')}J${j + 1}`"
    :muro="muro" :completo="completo" :veredicto="completo ? veredictoCruces(pv.delta) : null" @todo="revelarTodo"
  >
    <div class="pv-list">
      <div v-for="(c, i) in pv.items" :key="i" :class="['pv-card', { po: c.po, on: i < vistas }]">
        <span v-if="c.po" class="pv-tag po">Vida o muerte</span><span v-if="c.ex && !c.po" class="pv-tag">Exhibición</span><span v-if="c.ep && !c.po" class="pv-tag ep">Extraplayer</span>
        <LadoCruce :id="c.vmA ? null : c.a" /><span class="pv-vs">VS</span><LadoCruce :id="c.vmB ? null : c.b" derecha />
      </div>
    </div>
  </VentanaRedes>
</template>
