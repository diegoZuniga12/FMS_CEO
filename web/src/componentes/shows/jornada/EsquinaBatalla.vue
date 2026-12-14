<script setup lang="ts">
import { fpt } from '../../../juego/simulacion/batallas-fms.js'
import { freestyler } from '../../../vue/juego'
import Contador from '../../comunes/Contador.vue'
import EtiquetaEstilo from '../../comunes/EtiquetaEstilo.vue'
import Retrato from '../../comunes/Retrato.vue'

/** Un competidor en plena batalla, con su PTB. Lo que suma cada ronda sale por fuera del marcador. */
const props = defineProps<{
  id: string
  lado: 'A' | 'B'
  ptb: number
  ms: number
  suma: string
  conSuma: boolean
  fin: 'won' | 'lost' | null
  extraplayer?: boolean
}>()

const quien = freestyler(props.id)
const deMedioEnMedio = (n: number): string => fpt(Math.round(n * 2) / 2)
</script>

<template>
  <div :class="['fm-side', fin]">
    <Retrato etiqueta="span" class="fm-face lg trama" :de="quien" />
    <div class="fm-quien"><div class="fm-name">{{ quien.name }}</div><EtiquetaEstilo :de="quien" /><span v-if="extraplayer" class="tag-mini ep">EXTRAPLAYER</span></div>
    <div class="fm-marca"><div class="fm-ptbrow"><span v-if="lado === 'A'" id="fmXA" :class="['fm-plus', { show: conSuma }]">{{ suma }}</span><div class="fm-ptb"><Contador :hasta="ptb" :ms="ms" :formato="deMedioEnMedio" /></div><span v-if="lado === 'B'" id="fmXB" :class="['fm-plus', { show: conSuma }]">{{ suma }}</span></div>
    <div class="fm-ptbl">PTB</div></div>
  </div>
</template>
