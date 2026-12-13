<script setup lang="ts">
import { nJ } from '../../juego/simulacion/ligas.js'
import { isPC } from '../../pantallas/pc.js'
import type { Liga } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import { openChamp, openLineup, openPairs } from '../redes/ventanas'

/** Botones para volver a ver lo que se publicó en redes. */
const props = defineProps<{ clave: string }>()

const conSigno = (n: number): string => `${n >= 0 ? '+' : ''}${n}`

function enlacesDe(L: Liga) {
  const { clave } = props
  const j = Math.min(L.played, nJ(clave) - 1)
  const cruces = L.pv?.[j]
  return [
    ...(cruces?.shown && !L.finished && j === L.played ? [{ texto: `📣 Enfrentamientos oficiales J${j + 1} · ${conSigno(cruces.delta)} hype`, abrir: () => openPairs(clave, j) }] : []),
    ...(L.finished && L.champTw ? [{ texto: '🏆 Reacciones al campeón en X', abrir: () => openChamp(clave) }] : []),
    ...(L.lu?.shown ? [{ texto: `📣 Revelación del line up · reacción ${conSigno(L.lu.delta)} hype`, abrir: () => openLineup(clave) }] : []),
  ]
}

const v = useJuego(() => ({ enPC: isPC(), enlaces: enlacesDe(temporada().leagues[props.clave]!) }))
</script>

<template>
  <div v-if="v.enlaces.length" :class="{ 'pc-links': v.enPC }">
    <div v-for="e in v.enlaces" :key="e.texto" class="lu-again"><button class="btn small" @click="e.abrir"><Texto :t="e.texto" /></button></div>
  </div>
</template>
