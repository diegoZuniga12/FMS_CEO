<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { dineroCorto } from '../../vue/dinero'
import { setSpeaker, SPEAKERS, spkBusy, spkBy, spkCountry, spkImg, spkList, spkLocal, spkSlots, spkTxt } from '../../juego/staff/hosts.js'
import { pcFit } from '../../pantallas/pc.js'
import type { Staff } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import CajaStaff from './CajaStaff.vue'
import type { FichaStaff } from './TarjetaStaff.vue'

const props = defineProps<{ clave: string }>()

const ALTO_TARJETA = 122, ALTO_OCUPADO = 372

const ficha = (h: Staff, elegido: boolean): FichaStaff => ({
  nombre: h.name,
  foto: spkImg(h),
  etiqueta: h.fs ? 'freestyler' : undefined,
  pais: spkCountry(h),
  coste: dineroCorto(h.cost),
  local: spkLocal(h, props.clave),
  efectos: [`🎙️ ${spkTxt(h, props.clave)}`],
  ocupado: elegido ? null : spkBusy(temporada(), props.clave, h),
})

const v = useJuego(() => {
  const nombres: string[] = spkList(temporada().leagues[props.clave]!)
  const plazas: number = spkSlots(props.clave)
  const elegidos = (nombres.map(spkBy).filter(Boolean) as Staff[]).map((h) => ficha(h, true))
  const disponibles = (SPEAKERS as Staff[]).filter((h) => !nombres.includes(h.name)).sort((a, b) => b.cost - a.cost || a.name.localeCompare(b.name))
  return {
    plazas, elegidos,
    titulo: plazas > 1 ? 'Hosts y speakers' : 'Host o speaker',
    disponibles: disponibles.map((h) => ficha(h, false)),
    porPagina: pcFit(250, ALTO_TARJETA, ALTO_OCUPADO, 28),
  }
})
</script>

<template>
  <CajaStaff :titulo="v.titulo" :plazas="v.plazas" pendiente="Obligatorio" :elegidos="v.elegidos" :disponibles="v.disponibles" :plegado="`spkOpen_${clave}`" :pagina="`spk_${clave}`" :por-pagina="v.porPagina" :plegable="v.elegidos.length > 0" @elegir="setSpeaker(clave, $event)">
    <p v-if="isWS(clave)" class="step-note" style="margin:-4px 0 8px">En la World Series puedes repetir speakers de tus ligas nacionales.</p>
  </CajaStaff>
</template>
