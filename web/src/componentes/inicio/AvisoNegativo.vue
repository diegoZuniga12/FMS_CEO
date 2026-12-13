<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { isSandbox } from '../../juego/nucleo/partida.js'
import { empresa, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'

const v = useJuego(() => {
  const { lost, money: caja } = empresa()
  return { hay: !isSandbox() && !lost && caja < 0 && temporada().phase !== 'done', caja: money(caja) }
})
</script>

<template>
  <div v-if="v.hay" class="banner lost-banner" style="margin:0 0 14px"><Texto t="⚠️" /> <b>Estás en negativo ({{ v.caja }}).</b> Si terminas la temporada así no podrás pagar ningún line up: bancarrota y fin de la partida.</div>
</template>
