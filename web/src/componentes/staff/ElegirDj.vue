<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { dineroCorto } from '../../vue/dinero'
import { djBusy, djBy, djImg, djLocal, DJS, djTxt, setDJ } from '../../juego/staff/djs.js'
import { pcFit } from '../../pantallas/pc.js'
import type { Staff } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import CajaStaff from './CajaStaff.vue'
import type { FichaStaff } from './TarjetaStaff.vue'

const props = defineProps<{ clave: string }>()

const ALTO_TARJETA = 122, ALTO_OCUPADO = 392

const ficha = (d: Staff, elegido: boolean): FichaStaff => ({
  nombre: d.name,
  foto: djImg(d),
  pais: d.country!,
  coste: dineroCorto(d.cost),
  local: djLocal(d, props.clave),
  efectos: [`🎧 ${djTxt(d, props.clave)}`],
  ocupado: elegido ? null : djBusy(temporada(), props.clave, d),
})

const v = useJuego(() => {
  const { dj } = temporada().leagues[props.clave]!
  const actual = (dj ? djBy(dj) : null) as Staff | null
  const disponibles = (DJS as Staff[]).filter((d) => d.name !== dj).sort((a, b) => b.cost - a.cost || a.name.localeCompare(b.name))
  return {
    elegidos: actual ? [ficha(actual, true)] : [],
    disponibles: disponibles.map((d) => ficha(d, false)),
    porPagina: pcFit(250, ALTO_TARJETA, ALTO_OCUPADO, 28),
  }
})

const ayuda = isWS(props.clave)
  ? 'En la World Series puedes repetir DJs de tus ligas nacionales y aplican su pasiva completa.'
  : 'Un DJ local aplica su pasiva completa; uno de fuera, a la mitad. Cada DJ solo puede estar en una liga nacional.'
</script>

<template>
  <CajaStaff clase="dj-box" titulo="DJ" :plazas="1" pendiente="Obligatorio" :elegidos="v.elegidos" :disponibles="v.disponibles" :plegado="`djOpen_${clave}`" :pagina="`dj_${clave}`" :por-pagina="v.porPagina" :plegable="v.elegidos.length > 0" @elegir="setDJ(clave, $event)">
    <p class="step-note" style="margin:-4px 0 8px">{{ ayuda }}</p>
  </CajaStaff>
</template>
