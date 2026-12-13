<script setup lang="ts">
import { SLOTS } from '../../juego/nucleo/guardado.js'
import CabeceraMenu from './CabeceraMenu.vue'
import Muro from './Muro.vue'
import TarjetaPartida from './TarjetaPartida.vue'

defineProps<{ modo: 'new' | 'load' }>()
</script>

<template>
  <div class="portada tenue"><Muro />
  <div class="main-menu">
    <CabeceraMenu :titulo="modo === 'new' ? 'Nueva partida' : 'Cargar partida'" />
    <p class="step-note">{{ modo === 'new' ? 'Elige en qué slot guardar la nueva partida.' : 'Elige una partida guardada o importa una desde un archivo (.json) a un slot.' }}</p>
    <div class="slot-grid"><TarjetaPartida v-for="n in SLOTS" :key="n" :n="n" :modo="modo" /></div>
  </div></div>
</template>
