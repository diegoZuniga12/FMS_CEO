<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { isPC } from '../../pantallas/pc.js'
import { temporadaNum, useJuego } from '../../vue/juego'
import LogoCabecera from '../comunes/LogoCabecera.vue'
import ClasificacionFinal from './ClasificacionFinal.vue'
import JornadasCerradas from './JornadasCerradas.vue'

const props = defineProps<{ num: number; clave: string }>()

const enPC = useJuego(() => isPC())
const titulo = useJuego(() => `${ldef(props.clave)!.name} ${temporadaNum(props.num).year}`)
</script>

<template>
  <div v-if="!enPC" class="detail-head"><LogoCabecera :clave="clave" /><h2 style="margin:0">{{ titulo }}</h2></div>
  <div class="pc-two"><div><ClasificacionFinal :num="num" :clave="clave" /></div><div><JornadasCerradas :num="num" :clave="clave" /></div></div>
</template>
