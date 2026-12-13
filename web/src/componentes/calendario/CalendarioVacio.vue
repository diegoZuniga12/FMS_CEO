<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { lgSize } from '../../juego/simulacion/ligas.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { temporada, useJuego } from '../../vue/juego'

/** Sin los line ups completos todavía no se pueden poner fechas. */
const faltan = useJuego(() => {
  const s = temporada()
  return s.activeKeys
    .map((k) => ({ nombre: ldef(k)!.name, tiene: s.leagues[k]!.competitors.length, total: lgSize(k, s) as number }))
    .filter((l) => l.tiene < l.total)
    .map((l) => `${l.nombre} (${l.tiene}/${l.total})`)
    .join(', ')
})
</script>

<template>
  <div class="empty-state"><span class="big">Primero el line up</span>El calendario se elige cuando todas las ligas tienen su line up completo.<template v-if="faltan"> Falta: {{ faltan }}.</template><div style="margin-top:14px;"><button class="btn primary" @click="goto('dashboard')">Ir a fichajes</button></div></div>
</template>
