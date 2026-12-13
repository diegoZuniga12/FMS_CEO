<script setup lang="ts">
import { toggleSkipUnder } from '../../juego/competiciones/ascenso.js'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import Regla from '../inicio/Regla.vue'

const NOTA = 'Sin sorteo ni batallas de Cuna de Oro, General Rap, BDM o Monster Fu: solo quién ha ganado. Las Red Bull y la FMS Under se siguen viendo.'

const saltar = useJuego(() => !!temporada().skipUnder)
</script>

<template>
  <Regla titulo="Competiciones under" :nota="NOTA">
    <label :class="['asc-vom', { on: saltar }]"><input type="checkbox" :checked="saltar" @change="toggleSkipUnder()"> <b><Texto t="Skipear compes under" /></b></label>
  </Regla>
</template>
