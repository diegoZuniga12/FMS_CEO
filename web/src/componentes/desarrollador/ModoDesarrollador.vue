<script setup lang="ts">
import { ref } from 'vue'
import { STAR_THRESHOLDS } from '../../juego/datos/constantes.js'
import { dineroCorto } from '../../vue/dinero'
import { devApply, devAutoSign } from '../../juego/nucleo/modo-desarrollador.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { empresa, estado, temporada } from '../../vue/juego'
import { devConfirmReset, devNewFreestyler } from './ventanas'

/** Herramienta para probar: cambia la empresa al momento. */
const SUMAS = [50000, 250000, 1000000]
const ESTRELLAS = [0, 1, 2, 3, 4, 5]

const { money, reputation, stars } = empresa()
const { ui } = estado()

const dinero = ref<number | string>(Math.round(money))
const reputacion = ref<number | string>(Math.round(reputation))
const estrellas = ref(stars)

function elegirEstrellas(n: number): void {
  estrellas.value = n
  reputacion.value = (STAR_THRESHOLDS as number[])[n]!
}

const aplicar = (): void => devApply({ dinero: dinero.value, reputacion: reputacion.value, estrellas: estrellas.value })

function aplicarYFichar(): void {
  aplicar()
  devAutoSign()
}
</script>

<template>
  <h3>Modo desarrollador</h3>
  <p class="step-note" style="margin-bottom:12px;">Herramienta temporal para probar. Los cambios se aplican al momento.</p>
  <label class="field-label" for="dev_money">Dinero (€)</label>
  <div class="formrow"><input id="dev_money" v-model="dinero" type="number" step="1000"></div>
  <div class="formrow" style="gap:6px;"><button v-for="n in SUMAS" :key="n" class="btn small" @click="dinero = Math.round(money) + n">+{{ dineroCorto(n) }}</button></div>
  <span class="field-label">Estrellas</span>
  <div class="formrow" style="gap:6px;"><button v-for="n in ESTRELLAS" :key="n" :class="['btn', 'small', { primary: n === estrellas }]" @click="elegirEstrellas(n)">{{ n }}★</button></div>
  <label class="field-label" for="dev_rep">Reputación (se ajusta sola al elegir estrellas)</label>
  <div class="formrow"><input id="dev_rep" v-model="reputacion" type="number"></div>
  <div class="modal-actions" style="flex-wrap:wrap;">
    <label class="dev-check" style="margin-right:auto;"><input type="checkbox" :checked="ui.devStats" @change="ui.devStats = ($event.target as HTMLInputElement).checked"> Editar nivel y fama en la ficha de cada freestyler</label>
    <button class="btn" @click="devNewFreestyler">Añadir freestyler</button>
    <button class="btn danger" @click="devConfirmReset">Reiniciar juego desde 0</button>
    <button v-if="temporada().phase === 'pre'" class="btn" @click="aplicarYFichar">Aplicar y autocompletar fichajes</button>
    <button class="btn" @click="closeModal()">Cancelar</button>
    <button class="btn primary" @click="aplicar">Aplicar</button>
  </div>
</template>
