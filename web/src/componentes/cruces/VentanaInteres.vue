<script setup lang="ts">
import { nombreInteres } from '../../mundo/cruces'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { useMundo } from '../../vue/mundo'
import Medidor from '../mundo/Medidor.vue'
import Cruce from './Cruce.vue'
import { interesEn } from './interes'

/** De dónde sale el interés de un cruce: cada parte con sus puntos y su motivo. La suma es el número que se ve. */
const props = defineProps<{ clave: string; a: string; b: string }>()

const v = useMundo((c) => { const x = interesEn(c, props.clave, props.a, props.b); return { ...x, nombre: nombreInteres(x.total) } })
</script>

<template>
  <div class="mu-cab"><div><h3>Interés del cruce</h3><p>Cuanto más interesa, más público y más visitas trae la jornada.</p></div></div>
  <Cruce :a="a" :b="b" />
  <p class="interes-total"><b>{{ v.total }}</b> {{ v.nombre }}</p>
  <ul class="interes-partes"><li v-for="p in v.partes" :key="p.nombre"><Medidor :nombre="p.nombre" :v="(p.v / p.max) * 100" :texto="`${p.v} de ${p.max}`" :tono="p.v >= p.max * 0.75 ? 'bien' : 'normal'" /><small>{{ p.txt }}</small></li></ul>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
