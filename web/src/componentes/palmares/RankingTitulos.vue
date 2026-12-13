<script setup lang="ts">
import { flagOf } from '../../juego/redes/textos.js'
import { rankingTitulos } from '../../juego/simulacion/titulos.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { Competicion } from '../../tipos'
import { freestyler, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import LogoCompeticion from '../comunes/LogoCompeticion.vue'
import { Texto } from '../comunes/Texto'
import { showFreestyler } from '../freestylers/ficha'

const props = defineProps<{ de: Competicion }>()

const MAX_COPAS = 3

function resumen(ediciones: number, campeones: number): string {
  const s = campeones === 1 ? '' : 's'
  const es = (n: number): string => (n === 1 ? '' : 'es')
  return `${ediciones} edición${es(ediciones)} · ${campeones} campeón${es(campeones)} distinto${s}`
}

const v = useJuego(() => {
  const ranking = rankingTitulos(props.de) as { id: string; pos: number; years: number[] }[]
  return {
    resumen: resumen(ranking.reduce((n, r) => n + r.years.length, 0), ranking.length),
    filas: ranking.map(({ id, pos, years }) => {
      const quien = freestyler(id)
      return { id, pos, quien, bandera: flagOf(quien.country), detalle: `${quien.country} · ${years.join(', ')}`, titulos: years.length, copas: '🏆'.repeat(Math.min(years.length, MAX_COPAS)) }
    }),
  }
})

function verFicha(id: string): void {
  closeModal()
  showFreestyler(id)
}
</script>

<template>
  <div class="pal-head"><LogoCompeticion :de="de" :tam="56" /><div><h3 style="margin:0">{{ de.name }}</h3><small class="step-note">{{ v.resumen }}</small></div></div>
  <div v-if="v.filas.length" class="pal-rank">
    <div v-for="f in v.filas" :key="f.id" :class="['pal-row', { top: f.pos === 1 }]">
      <span class="pal-pos">{{ f.pos }}</span><Avatar :de="f.quien" :tam="34" />
      <span class="pal-who"><b @click="verFicha(f.id)">{{ f.quien.name }}</b><small><Texto :t="f.bandera" imagenes /> {{ f.detalle }}</small></span>
      <span class="pal-n"><span><Texto :t="f.copas" /></span><b>{{ f.titulos }}</b></span>
    </div>
  </div>
  <div v-else class="ach-empty"><span><Texto t="🏆" /></span><b>Todavía no hay campeones</b><small>Cuando se dispute esta competición en tu partida aparecerá aquí su palmarés.</small></div>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Cerrar</button></div>
</template>
