<script setup lang="ts">
import { RB_PLZ, rbdef, rbEvent } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import type { TorneoRedBull } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import TarjetaFreestyler from '../freestylers/TarjetaFreestyler.vue'
import CabeceraRedBull from './CabeceraRedBull.vue'

/** Un torneo nacional o el de Plazas. */
const props = defineProps<{ clave: string }>()

// los mismos países pueden ir a cualquiera de los dos
const COMPARTEN_PAISES = ['rb_usa', 'rb_cen']

function quienEntra(clave: string): string {
  if (clave === RB_PLZ.key) return 'Un freestyler por país, sin grandes estrellas (el podio anterior entra directo y no cuenta).'
  if (COMPARTEN_PAISES.includes(clave)) return 'Pueden entrar freestylers de EEUU y de Centroamérica (cada uno solo a una de las dos).'
  return `Pueden entrar: ${(rbdef(clave) as unknown as { countries: string[] }).countries.join(', ')}.`
}

const v = useJuego(() => {
  const s = temporada()
  const torneo = rbEvent(s, props.clave) as TorneoRedBull
  return {
    titulo: `${rbdef(props.clave)!.name} ${s.year}`,
    aviso: `${fmtDay(s.year, torneo.day)} · 16 freestylers, eliminación directa. ${quienEntra(props.clave)} El campeón va al Internacional.`,
    torneo,
    jugado: !!torneo.played,
    sorteado: !!s.rb.drawn,
    participantes: torneo.participants.map((id) => ({ id, podio: torneo.seeds.includes(id) })),
    anioPodio: s.year - 1,
  }
})
</script>

<template>
  <CabeceraRedBull :titulo="v.titulo" volver />
  <div class="banner">{{ v.aviso }}</div>
  <CuadroConPodio v-if="v.jugado" :de="v.torneo" />
  <div class="section-title"><h2>Participantes</h2></div>
  <div v-if="v.sorteado" class="fl-grid">
    <TarjetaFreestyler v-for="p in v.participantes" :id="p.id" :key="p.id"><template v-if="p.podio">{{ ' ' }}<span class="tag-mini rb-seed">Podio {{ v.anioPodio }}</span></template></TarjetaFreestyler>
  </div>
  <div v-else class="step-note">Se anuncian al empezar la temporada.</div>
</template>
