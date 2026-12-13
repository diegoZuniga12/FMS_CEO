<script setup lang="ts">
import { ref } from 'vue'
import { contexto } from '../../mundo/conexion'
import { credito, cuotaDe, pedirPrestamo } from '../../mundo/finanzas'
import { dinero } from '../../mundo/nucleo'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { hacer } from '../../vue/mundo'

const K = credito(contexto())
const monto = ref(Math.min(50000, K.max)), meses = ref<12 | 24 | 36>(24)
const pedir = (): void => { if (hacer((c) => pedirPrestamo(c, monto.value, meses.value)).ok) closeModal() }
</script>

<template>
  <div class="mu-cab"><div><h3>Pedir un préstamo</h3><p>El banco te deja hasta {{ dinero(K.max) }}. Con más prestigio y menos deuda, mejores condiciones.</p></div></div>
  <div class="mu-form">
    <label class="ancho"><span class="fila"><span>Cantidad</span><output>{{ dinero(monto) }}</output></span><input v-model.number="monto" type="range" min="5000" :max="Math.max(5000, K.max)" step="5000"></label>
    <label class="ancho">A devolver en<select v-model.number="meses"><option :value="12">12 meses</option><option :value="24">24 meses</option><option :value="36">36 meses</option></select></label>
  </div>
  <p class="mu-vacio">Devuelves {{ dinero(cuotaDe(monto, meses, K.interes) * meses) }}: {{ dinero(cuotaDe(monto, meses, K.interes)) }} al mes.</p>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cancelar</button><button class="btn primary" :disabled="K.max < 5000" @click="pedir">Pedirlo</button></div>
</template>
