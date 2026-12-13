<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { styleVariety } from '../../juego/simulacion/simulacion.js'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ clave: string }>()

const REPETIDO = 4 // a partir de aquí la comunidad se queja

function paisesRepetidos(ids: string[]): string[] {
  const paises = ids.map((id) => freestyler(id).country)
  return [...new Set(paises)].filter((p) => paises.filter((x) => x === p).length >= REPETIDO)
}

const v = useJuego(() => {
  const ids = temporada().leagues[props.clave]!.competitors
  if (!ids.length) return null
  const { counts, rep, bonus, n } = styleVariety(ids)
  return {
    paises: isWS(props.clave) ? paisesRepetidos(ids).join(' y ') : '',
    tono: rep.length ? 'bad' : bonus > 0 ? 'good' : '',
    texto: rep.length
      ? `⚠️ ${rep.join(' y ')} repetido 4+ veces: la liga empezará con mucho menos hype y la plantilla perderá un 20%`
      : `${n} estilos distintos: +${Math.max(0, bonus)} de hype al arrancar`,
    estilos: Object.entries(counts as Record<string, number>).sort((a, b) => b[1] - a[1]).map(([nombre, veces]) => ({ nombre, veces })),
  }
})
</script>

<template>
  <div v-if="v" class="pl-estilos">
    <p v-if="v.paises" class="bad"><Texto t="⚠️" /> {{ v.paises }} con 4 o más competidores: la comunidad se quejará y la plantilla perderá un 10% de hype.</p>
    <span v-for="e in v.estilos" :key="e.nombre" class="pl-estilo"><EtiquetaEstilo :de="{ name: e.nombre, style: e.nombre }" /><b :class="{ bad: e.veces >= REPETIDO }">{{ e.veces }}</b></span>
    <p :class="v.tono"><Texto :t="v.texto" /></p>
  </div>
</template>
