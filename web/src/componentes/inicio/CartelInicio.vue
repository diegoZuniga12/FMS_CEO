<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { nextSeason } from '../../juego/simulacion/simulacion.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { empresa, temporada, useJuego } from '../../vue/juego'
import Cartel from '../comunes/Cartel.vue'
import Casillas from '../comunes/Casillas.vue'
import LogoCompeticion from '../comunes/LogoCompeticion.vue'
import { showSummary } from '../resumen/ventanas'
import { VOTACION } from '../navegacion/proxima-fecha'
import { cartelDe, cartelFinal, type CartelFecha } from './cartel'

/** Lo primero de Inicio: qué es lo siguiente y quién se la juega. Con el año terminado, quién ganó el Internacional. */
const v = useJuego(() => {
  const s = temporada()
  return { proximo: s.phase === 'live' ? cartelDe(s) : null, final: s.phase === 'done' ? cartelFinal(s) : null, siguiente: empresa().lost ? null : s.year + 1 }
})
const tipo = (c: CartelFecha) => (c.clave === VOTACION ? 'rbi' : c.redBull ? 'rb' : 'fms')
const abrir = (c: CartelFecha): void => goto(c.vista.nombre, c.vista.key ? { key: c.vista.key } : {})
</script>

<template>
  <Cartel v-if="v.proximo" :clave="v.proximo.clave" :lados="v.proximo.lados" aria-label="Próxima fecha">
    <p class="cartel-cuando"><b>{{ v.proximo.cuando }}</b> {{ v.proximo.dia }}</p>
    <button type="button" class="cartel-titulo" @click="abrir(v.proximo)"><LogoCompeticion :de="{ key: v.proximo.clave, name: v.proximo.nombre, kind: tipo(v.proximo) }" :tam="34" /><h2>{{ v.proximo.nombre }}</h2></button>
    <p v-if="v.proximo.detalle" class="cartel-detalle">{{ v.proximo.detalle }}</p>
    <Casillas v-if="v.proximo.jornadas" v-bind="v.proximo.jornadas" que="jornadas jugadas" />
    <p v-if="v.proximo.asunto" class="cartel-asunto">{{ v.proximo.asunto }}</p>
  </Cartel>
  <Cartel v-else-if="v.final" class="de-oro" :clave="INTL.key" :lados="v.final.lados">
    <div class="cartel-titulo"><LogoCompeticion :de="{ key: INTL.key, name: INTL.name, kind: 'intl' }" :tam="34" /><h2>{{ v.final.titulo }}</h2></div>
    <div v-if="v.siguiente" class="cartel-botones"><button type="button" class="btn" @click="showSummary()">Ver resumen</button><button type="button" class="btn primary" @click="nextSeason()">Preparar temporada {{ v.siguiente }}</button></div>
  </Cartel>
</template>
