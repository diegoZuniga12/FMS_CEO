<script setup lang="ts">
import { rbdef } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import type { TorneoRedBull } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { dentroDe } from '../navegacion/proxima-fecha'
import { ultimoCampeon } from './plazas'

/** Cartel de un clasificatorio: su campeón si ya se jugó; si no, la fecha y quién llega con podio. */
const props = defineProps<{ de: TorneoRedBull; toca: boolean }>()

const CARAS = 3

const v = useJuego(() => {
  const s = temporada()
  const { key, day, played, champion, seeds, participants } = props.de
  const nombre = rbdef(key)!.name
  const fecha = fmtDay(s.year, day)
  const quienes = (ids: string[]) => ids.map((id) => freestyler(id)).filter(Boolean)
  if (played) return { nombre, cuando: fecha, grande: freestyler(champion!).name, detalle: 'Campeón, va al Internacional', caras: quienes([champion!]) }
  const cuando = s.phase === 'pre' ? '' : s.phase === 'live' && day >= s.day ? dentroDe(day - s.day) : 'Sin jugar'
  if (s.rb.drawn) {
    const caras = quienes((seeds.length ? seeds : participants).slice(0, CARAS))
    return { nombre, cuando, grande: fecha, detalle: `${participants.length} participantes, ${seeds.length} por podio`, caras }
  }
  const anterior = ultimoCampeon(s, key)
  return { nombre, cuando, grande: fecha, detalle: anterior ? `Último campeón: ${freestyler(anterior)?.name ?? '—'}` : 'Participantes por anunciar', caras: quienes(anterior ? [anterior] : []) }
})
</script>

<template>
  <button type="button" :class="['rb-cartel', { falta: !de.played, toca }]" @click="goto('redbull', { key: de.key })">
    <span class="rb-cartel-fotos"><Retrato v-for="c in v.caras" :key="c.id" class="rb-cartel-foto trama" :de="c" etiqueta="span" /></span>
    <span v-if="v.cuando" class="rb-cartel-cuando">{{ v.cuando }}</span>
    <span class="rb-cartel-torneo">{{ v.nombre }}</span><strong>{{ v.grande }}</strong><small>{{ v.detalle }}</small>
  </button>
</template>
