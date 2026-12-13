<script setup lang="ts">
import { dineroCorto } from '../../vue/dinero'
import { jdBusy, jdBy, jdCost, jdCountry, jdFs, jdImg, jdLikesTxt, jdList, jdLocal, JUDGES, prevJudges, repeatJudges, setJudge } from '../../juego/staff/jurados.js'
import { pcFit } from '../../pantallas/pc.js'
import type { Staff } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import AyudaJurado from './AyudaJurado.vue'
import CajaStaff from './CajaStaff.vue'
import type { FichaStaff } from './TarjetaStaff.vue'

const props = defineProps<{ clave: string }>()

const JUECES = 5

function ficha(j: Staff, elegido: boolean): FichaStaff {
  const coste: number = jdCost(j, props.clave)
  return {
    nombre: j.name,
    foto: jdImg(j),
    etiqueta: jdFs(j) ? 'competidor' : undefined,
    pais: jdCountry(j),
    coste: coste ? dineroCorto(coste) : 'Gratis',
    local: jdLocal(j, props.clave),
    efectos: [`❤️ ${jdLikesTxt(j)}`, ...(j.txt ? [`⚡ ${j.txt}`] : [])],
    ocupado: elegido ? null : jdBusy(temporada(), props.clave, j),
  }
}

// primero los del país de la liga
const porCercania = (a: Staff, b: Staff): number =>
  Number(jdLocal(b, props.clave)) - Number(jdLocal(a, props.clave)) || b.cost - a.cost || a.name.localeCompare(b.name)

const ALTO_TARJETA = 134, ALTO_OCUPADO = 372

const v = useJuego(() => {
  const nombres: string[] = jdList(temporada(), props.clave)
  const anteriores: string[] = prevJudges(props.clave)
  const elegidos = (nombres.map(jdBy).filter(Boolean) as Staff[]).map((j) => ficha(j, true))
  const disponibles = (JUDGES as Staff[]).filter((j) => !nombres.includes(j.name)).sort(porCercania)
  return {
    elegidos,
    completo: nombres.length >= JUECES,
    repetibles: anteriores.some((n) => !nombres.includes(n)) ? anteriores.join(', ') : null,
    disponibles: disponibles.map((j) => ficha(j, false)),
    porPagina: pcFit(250, ALTO_TARJETA, ALTO_OCUPADO, 28),
  }
})

const ayuda = (): void => abrirVentana(AyudaJurado, {}, { clase: 'tutwide' })
</script>

<template>
  <CajaStaff clase="jd-box" titulo="Jurado" :plazas="JUECES" :pendiente="`Obligatorio · ${JUECES}`" :elegidos="v.elegidos" :disponibles="v.disponibles" :plegado="`jdOpen_${clave}`" :pagina="`jd_${clave}`" :por-pagina="v.porPagina" :plegable="v.completo" @elegir="setJudge(clave, $event)">
    <template #ayuda>{{ ' ' }}<button class="info-btn" aria-label="Cómo funcionan los jurados" @click="ayuda">i</button></template>
    <template #botones><button v-if="v.repetibles" class="btn small" :title="v.repetibles" @click="repeatJudges(clave)">↻ Repetir jueces</button></template>
  </CajaStaff>
</template>
