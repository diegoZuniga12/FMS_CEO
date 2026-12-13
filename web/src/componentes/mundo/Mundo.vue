<script setup lang="ts">
import { useMundo } from '../../vue/mundo'
import Pestanas from '../comunes/Pestanas.vue'
import Archivo from './Archivo.vue'
import Competencias from './Competencias.vue'
import Medios from './Medios.vue'
import Noticias from './Noticias.vue'
import Organizaciones from './Organizaciones.vue'
import Rankings from './Rankings.vue'

/** La escena entera: lo que pasa aunque no juegues tú. */
const PESTANAS = [{ clave: 'noticias', titulo: 'Noticias' }, { clave: 'competencias', titulo: 'Competencias' }, { clave: 'organizaciones', titulo: 'Organizaciones' }, { clave: 'rankings', titulo: 'Rankings' }, { clave: 'medios', titulo: 'Medios y público' }, { clave: 'archivo', titulo: 'Archivo' }]
const v = useMundo((c) => ({ gente: Object.values(c.m.carreras).filter((k) => !k.retiro).length, comps: c.m.comps.filter((k) => k.activa).length, orgs: c.m.orgs.filter((o) => o.activa).length }))
</script>

<template>
  <Pestanas id="mundo" :pestanas="PESTANAS">
    <template #extra><div class="mu-extra"><span><b>{{ v.gente }}</b> compitiendo</span><span><b>{{ v.comps }}</b> competencias</span><span><b>{{ v.orgs }}</b> organizaciones</span></div></template>
    <template #noticias><Noticias /></template>
    <template #competencias><Competencias /></template>
    <template #organizaciones><Organizaciones /></template>
    <template #rankings><Rankings /></template>
    <template #medios><Medios /></template>
    <template #archivo><Archivo /></template>
  </Pestanas>
</template>
