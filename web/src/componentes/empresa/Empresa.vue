<script setup lang="ts">
import { famaCompania } from '../../mundo/compania'
import { useMundo } from '../../vue/mundo'
import Pestanas from '../comunes/Pestanas.vue'
import Alianzas from './Alianzas.vue'
import Comercial from './Comercial.vue'
import Equipo from './Equipo.vue'
import Finanzas from './Finanzas.vue'
import General from './General.vue'
import Paises from './Paises.vue'
import Resumen from './Resumen.vue'
import Talento from './Talento.vue'

/** La FMS por dentro: una sola marca, sus países y la compañía que las mueve. */
const v = useMundo((c) => {
  const { cia } = c.m
  const pendiente = cia.bandeja.length
  return {
    pestanas: [
      { clave: 'general', titulo: 'General' }, { clave: 'paises', titulo: 'Por país' }, { clave: 'resumen', titulo: 'Decisiones', cuenta: pendiente ? String(pendiente) : null }, { clave: 'comercial', titulo: 'Marketing y marcas' },
      { clave: 'talento', titulo: 'Talento' }, { clave: 'equipo', titulo: 'Equipo' }, { clave: 'alianzas', titulo: 'Alianzas' }, { clave: 'finanzas', titulo: 'Finanzas' },
    ],
    prest: Math.round(cia.prest), fama: famaCompania(c),
  }
})
</script>

<template>
  <Pestanas id="empresa" :pestanas="v.pestanas">
    <template #extra><div class="mu-extra"><span :title="v.fama.txt">{{ v.fama.nombre }}</span><span>Prestigio <b>{{ v.prest }}</b></span></div></template>
    <template #general><General /></template>
    <template #paises><Paises /></template>
    <template #resumen><Resumen /></template>
    <template #talento><Talento /></template>
    <template #equipo><Equipo /></template>
    <template #comercial><Comercial /></template>
    <template #alianzas><Alianzas /></template>
    <template #finanzas><Finanzas /></template>
  </Pestanas>
</template>
