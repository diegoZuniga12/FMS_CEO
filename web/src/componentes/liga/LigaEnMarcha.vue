<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { isPC } from '../../pantallas/pc.js'
import { temporada, useJuego } from '../../vue/juego'
import BarraHype from '../comunes/BarraHype.vue'
import CabeceraLiga from '../comunes/CabeceraLiga.vue'
import Pestanas, { type Pestana } from '../comunes/Pestanas.vue'
import ElegirCruces from '../cruces/ElegirCruces.vue'
import ExhibicionObligada from '../exhibicion/ExhibicionObligada.vue'
import Patrocinadores from '../patrocinio/Patrocinadores.vue'
import Sedes from '../sedes/Sedes.vue'
import { tieneSedes } from '../sedes/sedes'
import Clasificacion from './Clasificacion.vue'
import EnlacesRedes from './EnlacesRedes.vue'
import Jornada from './Jornada.vue'
import MvpJornada from './MvpJornada.vue'
import StaffEnMarcha from './StaffEnMarcha.vue'
import { volverA } from './volver'

/** Una liga con la temporada empezada o ya terminada. */
const props = defineProps<{ clave: string }>()

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const conSedes = !L.finished && tieneSedes(props.clave)
  const pestanas: Pestana[] = [
    { clave: 'resumen', titulo: 'Clasificación y jornadas' },
    ...(conSedes ? [{ clave: 'sedes', titulo: 'Sedes' }] : []),
    { clave: 'staff', titulo: 'Staff y patrocinadores' },
  ]
  return {
    enPC: isPC(),
    titulo: `${ldef(props.clave)!.name} ${s.year}`,
    volver: volverA(),
    hype: L.hype,
    eligeCruces: !!L.manual && !L.finished,
    conSedes, pestanas,
  }
})
</script>

<template>
  <template v-if="v.enPC">
    <div class="pc-lghead">
      <div class="back-link" @click="goto(v.volver.vista)">‹ {{ v.volver.nombre }}</div>
      <CabeceraLiga :clave="clave" :titulo="v.titulo" />
      <BarraHype :hype="v.hype" />
    </div>
    <Pestanas :id="`lg_${clave}`" :pestanas="v.pestanas">
      <template #extra><EnlacesRedes :clave="clave" /></template>
      <template #resumen>
        <ElegirCruces v-if="v.eligeCruces" :clave="clave" />
        <div class="pc-two">
          <div><Clasificacion :clave="clave" /></div>
          <div><Jornada :clave="clave"><ExhibicionObligada :clave="clave" /><MvpJornada :clave="clave" /></Jornada></div>
        </div>
      </template>
      <template #sedes><Sedes :clave="clave" /></template>
      <template #staff><Patrocinadores :clave="clave" /><StaffEnMarcha :clave="clave" /></template>
    </Pestanas>
  </template>
  <template v-else>
    <div class="back-link" @click="goto(v.volver.vista)">‹ {{ v.volver.nombre }}</div>
    <CabeceraLiga :clave="clave" :titulo="v.titulo" />
    <Patrocinadores :clave="clave" />
    <BarraHype :hype="v.hype" />
    <StaffEnMarcha :clave="clave" />
    <EnlacesRedes :clave="clave" />
    <ElegirCruces v-if="v.eligeCruces" :clave="clave" />
    <Clasificacion :clave="clave" />
    <Jornada :clave="clave" />
    <Sedes v-if="v.conSedes" :clave="clave" />
    <ExhibicionObligada :clave="clave" />
    <MvpJornada :clave="clave" />
  </template>
</template>
