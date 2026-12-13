<script setup lang="ts">
import { WEEKDAY_TICKET } from '../../juego/competiciones/red-bull.js'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'

const MENOS = Math.round((1 - WEEKDAY_TICKET) * 100)
const TEXTO = `Elige una liga y toca días vacíos para poner sus jornadas. Toca una fecha ya puesta para quitarla. No puede haber dos eventos el mismo día, y los días de Red Bull están ocupados. De lunes a jueves la taquilla es un ${MENOS}% menor que de viernes a domingo (🎟).`

const texto = useJuego(() => TEXTO + (temporada().intlEnabled ? ' El Internacional se coloca cuando estén todas las jornadas nacionales, y siempre después de la última.' : ''))
</script>

<template>
  <div class="banner"><span><Texto :t="texto" /></span></div>
</template>
