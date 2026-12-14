<script setup lang="ts">
import type { Eliminatoria } from '../../tipos'
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { showFreestyler } from '../freestylers/ficha'
import ColumnaCuadro from './ColumnaCuadro.vue'
import DueloCuadro from './DueloCuadro.vue'
import { repartir } from './reparto'

/** El cuadro de un torneo ya jugado, con el campeón en el centro. */
const props = defineProps<{ de: Eliminatoria }>()

const RONDAS_CON_OCTAVOS = 4
const nombre = (id: string | null | undefined): string => (id ? freestyler(id)?.name : undefined) ?? '—'

const v = useJuego(() => {
  const { bracket, champion, runnerUp, third } = props.de
  const rondas = bracket ? [...bracket.rounds] : []
  return {
    ...repartir(rondas),
    corto: rondas.length < RONDAS_CON_OCTAVOS,
    tercero: bracket?.third,
    campeon: champion ? freestyler(champion) : undefined,
    podio: [
      { quien: nombre(champion), texto: 'Campeón' },
      { quien: nombre(runnerUp), texto: 'Subcampeón' },
      { quien: nombre(third), texto: 'Tercer puesto' },
    ],
  }
})
</script>

<template>
  <ol class="ko-podio"><li v-for="p in v.podio" :key="p.texto"><small>{{ p.texto }}</small><b>{{ p.quien }}</b></li></ol>
  <div class="ko-marco"><div :class="['llave', { corto: v.corto }]">
    <ColumnaCuadro v-for="c in v.izquierda" :key="c.nombre" :de="c" />
    <div class="ko-centro">
      <button v-if="v.campeon" type="button" class="ko-campeon" :title="`Ver la ficha de ${v.campeon.name}`" @click="showFreestyler(v.campeon.id)">
        <Retrato class="ko-campeon-foto trama" :de="v.campeon" etiqueta="span" /><small>Campeón</small><strong>{{ v.campeon.name }}</strong>
      </button>
      <div v-else></div>
      <div v-if="v.final" class="ko-final"><h3>Final</h3><DueloCuadro :de="v.final" /></div>
      <div v-if="v.tercero" class="ko-tercero"><h3>Tercer puesto</h3><DueloCuadro :de="v.tercero" /></div>
    </div>
    <ColumnaCuadro v-for="c in v.derecha" :key="c.nombre" :de="c" />
  </div></div>
</template>
