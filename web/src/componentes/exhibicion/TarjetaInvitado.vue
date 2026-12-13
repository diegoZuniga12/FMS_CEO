<script setup lang="ts">
import { isAngry } from '../../juego/eventos/unicos.js'
import { dineroCorto } from '../../vue/dinero'
import type { Freestyler } from '../../tipos'
import { useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import { Texto } from '../comunes/Texto'

/** Freestyler al que se puede invitar a una sola batalla: exhibición o extraplayer. */
const props = defineProps<{ de: Freestyler; cobra: number; elegido: boolean }>()

const v = useJuego(() => {
  const { name, country, nivel, fama } = props.de
  return { name, country, nivel, fama, enfadado: isAngry(props.de) as boolean }
})
</script>

<template>
  <div :class="['pick-item', { checked: elegido }]">
    <Avatar :de="de" :tam="32" :letra="15" />
    <div style="min-width:0;"><div class="pname">{{ v.name }}</div><EtiquetaEstilo :de="de" /><div class="pcountry">{{ v.country }}</div></div>
    <div class="pick-stats">Nivel <b>{{ v.nivel }}</b><br>Fama <b>{{ v.fama }}</b><br><span v-if="v.enfadado" class="tag-mini angry"><Texto t="😠 Enfadado" /></span><span v-else class="sal">{{ dineroCorto(cobra) }}</span></div>
  </div>
</template>
