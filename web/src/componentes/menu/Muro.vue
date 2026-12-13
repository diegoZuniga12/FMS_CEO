<script setup lang="ts">
import { carasDelMuro } from './muro'

/** Fondo de la portada: un muro de carteles que sube despacio y se va encendiendo de uno en uno. */
const COLUMNAS = 6
const POR_COLUMNA = 6
const SEGUNDOS_ENCENDIDO = 2.5

const columnas = carasDelMuro(COLUMNAS, POR_COLUMNA)
const ciclo = COLUMNAS * POR_COLUMNA * SEGUNDOS_ENCENDIDO
</script>

<template>
  <div class="muro-marco" aria-hidden="true"><div class="muro" :style="{ '--ciclo': `${ciclo}s` }">
    <div v-for="(caras, c) in columnas" :key="c" class="muro-col">
      <template v-for="vuelta in 2" :key="vuelta">
        <figure v-for="x in caras" :key="x.nombre" :style="{ '--turno': `${x.turno * SEGUNDOS_ENCENDIDO}s` }"><img :src="x.foto" alt="" width="160" height="160"><img class="muro-color" :src="x.foto" alt="" width="160" height="160"><figcaption>{{ x.nombre }}</figcaption></figure>
      </template>
    </div>
  </div></div>
</template>
