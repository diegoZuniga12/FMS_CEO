<script setup lang="ts">
import { ascLeagueOf } from '../../juego/competiciones/ascenso.js'
import { ldef } from '../../juego/datos/constantes.js'
import { STREAMERS } from '../../juego/datos/streamers.js'
import { uqClose } from '../../juego/eventos/unicos.js'
import type { EventoUnico } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import Retrato from '../comunes/Retrato.vue'
import MarcoEvento from './MarcoEvento.vue'

/** Rodrigo Quesada presenta a los que patrocina esta temporada. */
defineProps<{ ev: EventoUnico }>()

const foto = (STREAMERS as Record<string, { photo?: string | null }>).quesada?.photo

const equipo = useJuego(() => (temporada().teamRQ?.ids ?? []).map((id) => {
  const quien = freestyler(id)
  const liga = ascLeagueOf(quien) as string
  return { quien, liga, siglas: ldef(liga)!.short }
}))
</script>

<template>
  <MarcoEvento seccion="🔥 Team RQ" :dia="ev.day" titulo="Rodrigo Quesada presenta el Team RQ">
    <div class="rq-head"><img v-if="foto" :src="foto" alt=""><p>Rodrigo Quesada va a patrocinar a estos competidores esta temporada. Tendrán más opciones de entrar en las competiciones under y en Red Bull, y les irá mejor en el ranking de ascenso.</p></div>
    <div class="rq-grid">
      <div v-for="p in equipo" :key="p.quien.id" class="rq-card"><Retrato etiqueta="span" class="rq-ph" :de="p.quien" /><b>{{ p.quien.name }}</b><span class="rq-lg"><LogoLiga :clave="p.liga" :tam="16" /> {{ p.siglas }}</span></div>
    </div>
    <p class="step-note">Solo dura esta temporada.</p>
  </MarcoEvento>
  <div class="modal-actions"><button class="btn primary" @click="uqClose(ev.id)">Seguir</button></div>
</template>
