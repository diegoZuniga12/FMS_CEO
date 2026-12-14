<script setup lang="ts">
import { RB_PLZ, rbdef, rbEvent } from '../../juego/competiciones/red-bull.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import type { TorneoRedBull } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import Pestanas from '../comunes/Pestanas.vue'
import CuadroConPodio from '../eliminatorias/CuadroConPodio.vue'
import Panel from '../mundo/Panel.vue'
import CabeceraRedBull from './CabeceraRedBull.vue'
import Participante from './Participante.vue'

/** Un torneo nacional o el de Plazas. */
const props = defineProps<{ clave: string }>()

const PESTANAS = [{ clave: 'cuadro', titulo: 'El cuadro' }, { clave: 'gente', titulo: 'Participantes' }]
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
    participantes: torneo.participants.map((id) => ({ id, motivo: torneo.seeds.includes(id) ? `Podio ${s.year - 1}` : undefined })),
  }
})
</script>

<template>
  <div :class="['rb-pantalla', { 'con-pestanas': v.jugado }]">
    <CabeceraRedBull :titulo="v.titulo" volver>{{ v.aviso }}</CabeceraRedBull>
    <Pestanas v-if="v.jugado" id="rb_torneo" :pestanas="PESTANAS">
      <template #cuadro><CuadroConPodio :de="v.torneo" /></template>
      <template #gente><div class="plazas"><Participante v-for="p in v.participantes" :id="p.id" :key="p.id" :motivo="p.motivo" /></div></template>
    </Pestanas>
    <Panel v-else titulo="Participantes" :nota="v.sorteado ? `${v.participantes.length} plazas` : ''">
      <div v-if="v.sorteado" class="plazas"><Participante v-for="p in v.participantes" :id="p.id" :key="p.id" :motivo="p.motivo" /></div>
      <p v-else class="step-note">Se anuncian al empezar la temporada.</p>
    </Panel>
  </div>
</template>
