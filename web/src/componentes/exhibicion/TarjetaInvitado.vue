<script setup lang="ts">
import { isAngry } from '../../juego/eventos/unicos.js'
import { flagOf } from '../../juego/redes/textos.js'
import type { Freestyler } from '../../tipos'
import { dineroCorto } from '../../vue/dinero'
import { useJuego } from '../../vue/juego'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'

/** Freestyler al que se puede invitar a una sola batalla: exhibición o extraplayer. */
const props = defineProps<{ de: Freestyler; cobra: number; elegido: boolean }>()

const v = useJuego(() => {
  const { name, country, nivel, fama, hype } = props.de
  return {
    name, country,
    bandera: flagOf(country) as string,
    enfadado: isAngry(props.de) as boolean,
    cifras: [['Nivel', nivel], ['Fama', fama], ['Hype', hype == null ? '—' : Math.round(hype)]] as [string, number | string][],
  }
})
</script>

<template>
  <button type="button" :class="['cand', { fichado: elegido }]" :aria-pressed="elegido">
    <span class="cand-arriba">
      <Retrato class="cand-foto" :de="de" etiqueta="span" />
      <span v-if="v.enfadado" class="cand-avisos"><span class="mal"><Texto t="😠 Enfadado" /></span></span><span v-if="elegido" class="cand-ok">Elegido</span>
      <span class="cand-nombre"><strong>{{ v.name }}</strong><span :title="v.country"><Texto :t="v.bandera" imagenes /><EtiquetaEstilo :de="de" /></span></span>
    </span>
    <span class="cand-cifras"><span v-for="[t, n] in v.cifras" :key="t"><small>{{ t }}</small><b>{{ n }}</b></span></span>
    <span class="cand-precio">{{ dineroCorto(cobra) }}</span>
  </button>
</template>
