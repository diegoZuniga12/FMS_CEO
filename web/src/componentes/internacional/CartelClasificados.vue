<script setup lang="ts">
import { freestyler, temporada, useJuego } from '../../vue/juego'
import { colorDe } from '../comunes/color-liga'
import Retrato from '../comunes/Retrato.vue'
import { showFreestyler } from '../freestylers/ficha'
import Panel from '../mundo/Panel.vue'
import { clasificadosHoy } from './clasificados'

/** Los dieciséis que estarían en el Internacional con la clasificación de hoy. */
const v = useJuego(() => {
  const c = clasificadosHoy(temporada())
  return c && { firme: c.firme, quienes: c.quienes.map((x) => ({ ...x, quien: freestyler(x.id), color: colorDe(x.liga) })) }
})
</script>

<template>
  <Panel v-if="v" :titulo="v.firme ? 'Los clasificados' : 'Si las ligas acabaran hoy'" :nota="`${v.quienes.length} plazas`">
    <div class="line-up">
      <button v-for="x in v.quienes" :key="x.id" type="button" class="line-up-uno" :style="x.color" @click="showFreestyler(x.id)">
        <Retrato class="line-up-foto" :de="x.quien" etiqueta="span" /><strong>{{ x.quien.name }}</strong><small>{{ x.merito }}</small>
      </button>
    </div>
  </Panel>
</template>
