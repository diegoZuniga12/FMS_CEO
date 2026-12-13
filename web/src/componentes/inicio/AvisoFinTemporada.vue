<script setup lang="ts">
/** La partida se ha perdido. Si solo ha terminado el año, lo cuenta el cartel de Inicio. */
import { toMenu } from '../../pantallas/menu.js'
import { empresa, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import { showBankrupt, showSummary } from '../resumen/ventanas'

const v = useJuego(() => {
  return { perdida: temporada().phase === 'done' && !!empresa().lost }
})
</script>

<template>
  <div v-if="v.perdida" class="banner lost-banner"><Texto t="💀" /> <b>Bancarrota:</b> has endeudado la empresa y la partida ha terminado.&nbsp;<button class="btn small" @click="showBankrupt()">Ver final</button>&nbsp;<button class="btn small" @click="showSummary(true)">Ver resumen</button>&nbsp;<button class="btn small primary" @click="toMenu()">Volver al menú</button></div>
</template>
