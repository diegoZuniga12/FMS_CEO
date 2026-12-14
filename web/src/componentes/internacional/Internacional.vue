<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { openChamp, openLineup } from '../redes/ventanas'
import { temporada, useJuego } from '../../vue/juego'
import CabeceraLiga from '../comunes/CabeceraLiga.vue'
import Cartel from '../comunes/Cartel.vue'
import { Texto } from '../comunes/Texto'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import SedeInternacional from '../inicio/SedeInternacional.vue'
import { dentroDe } from '../navegacion/proxima-fecha'
import CartelClasificados from './CartelClasificados.vue'

function plazas(ligas: number): string {
  if (ligas === 4) return 'top 4 de cada una de las 4 ligas'
  if (ligas === 5) return 'top 3 de cada liga (15) + el mejor cuarto'
  return 'top 2 de cada liga (12) + cupo del campeón vigente + mejores terceros'
}

const v = useJuego(() => {
  const s = temporada()
  const { intl } = s
  const delta = intl.lu?.delta ?? 0
  return {
    titulo: `${INTL.name} ${s.year}`,
    conCampeon: !!intl.champTw,
    lineUp: intl.lu?.shown ? `📣 Revelación del line up · ${delta >= 0 ? '+' : ''}${delta}% visitas` : '',
    activo: s.intlEnabled,
    eligeSede: s.phase === 'pre',
    sede: intl.sede ? `📍 ${intl.sede}. ` : '',
    lugar: intl.sede ?? '',
    fecha: intl.date != null ? fmtDay(s.year, intl.date) : '',
    cuando: intl.date != null && s.phase === 'live' ? dentroDe(intl.date - s.day) : '',
    clasificacion: `Clasificación: ${plazas(s.activeKeys.length)}. Los cruces se sortean el día del evento.`,
    vigente: s.defendingChampion ? [{ id: s.defendingChampion, dato: 'Campeón vigente' }] : [],
    nota: intl.note ?? '',
    intl,
    jugado: !!intl.bracket,
  }
})
</script>

<template>
  <CabeceraLiga :clave="INTL.key" :titulo="v.titulo" />
  <div v-if="v.jugado || v.conCampeon || v.lineUp" class="ko-datos">
    <span><Texto v-if="v.jugado" :t="v.sede + v.nota" /></span>
    <button v-if="v.conCampeon" class="btn small" @click="openChamp(INTL.key)"><Texto t="🏆 Reacciones al campeón en X" /></button>
    <button v-if="v.lineUp" class="btn small" @click="openLineup(INTL.key)"><Texto :t="v.lineUp" /></button>
  </div>
  <div v-if="v.jugado" style="--ko-resto:158px"><CuadroConPodio :de="v.intl" /></div>
  <div v-else-if="!v.activo" class="empty-state"><span class="big">No activo</span>Necesitas 4 ligas activas para organizarlo.</div>
  <template v-else>
    <SedeInternacional v-if="v.eligeSede" />
    <Cartel :clave="INTL.key" :lados="v.vigente">
      <p class="cartel-cuando"><b>{{ v.cuando || 'Aún sin fecha' }}</b> {{ v.fecha }}</p>
      <h2 class="cartel-grande">{{ v.lugar || 'Sede por elegir' }}</h2>
      <p class="cartel-asunto">{{ v.clasificacion }}</p>
    </Cartel>
    <CartelClasificados />
  </template>
</template>
