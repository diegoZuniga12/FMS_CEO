<script setup lang="ts">
import { nombreInteres, valorarJornada } from '../../mundo/cruces'
import { tablaDe } from '../../mundo/puente'
import { temporada } from '../../vue/juego'
import { useMundo } from '../../vue/mundo'

/** Lo que tira la jornada con los cruces puestos hasta ahora. */
const props = defineProps<{ clave: string; parejas: [string, string][] }>()

const v = useMundo((c) => {
  const { interes, taquilla } = valorarJornada(c, props.parejas, tablaDe(temporada().leagues[props.clave]!)), dif = Math.round((taquilla - 1) * 100)
  return { interes, nombre: nombreInteres(interes).toLowerCase(), dif, taquilla: dif ? `${dif > 0 ? '+' : '−'}${Math.abs(dif)} % de taquilla` : 'taquilla normal' }
})
</script>

<template>
  <span class="cruces-cartel" title="Cuenta la media de los cruces y, sobre todo, el mejor. La taquilla se compara con una jornada normal de esta liga">Cartel <b>{{ v.interes }}</b>, {{ v.nombre }}: <span :class="v.dif > 0 ? 'mu-bien' : v.dif < 0 ? 'mu-mal' : ''">{{ v.taquilla }}</span></span>
</template>
