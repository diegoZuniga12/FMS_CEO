<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ num: number }>()

const motivo = useJuego(() => {
  const { lost, noLU } = temporadaNum(props.num).summary!
  if (!lost) return ''
  return noLU ? `No te llega ni para el line up más barato (${money(noLU)}).` : 'Has endeudado la empresa: con la caja en negativo no puedes pagar ningún line up.'
})
</script>

<template>
  <div v-if="motivo" class="banner lost-banner"><Texto t="💀" /> <b>Bancarrota.</b> {{ motivo }}</div>
</template>
