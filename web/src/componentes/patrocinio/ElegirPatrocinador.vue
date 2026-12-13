<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { assignSponsor, leagueSponsors, removeSponsor, spLocked, sponsorClash, spPool } from '../../juego/economia/patrocinadores.js'
import { money } from '../../juego/nucleo/fechas.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { Patrocinador } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import EfectoPatrocinador from './EfectoPatrocinador.vue'
import LogoPatrocinador from './LogoPatrocinador.vue'

/** Un hueco de patrocinio: lo que hay firmado y las ofertas para ponerle. */
const props = defineProps<{ clave: string; hueco: number }>()

const v = useJuego(() => {
  const actual = (leagueSponsors(props.clave) as (Patrocinador | null)[])[props.hueco] ?? null
  return {
    actual,
    firmado: spLocked(actual) as boolean,
    proxima: temporada().year + 1,
    ofertas: [...(spPool(props.clave) as Patrocinador[])].sort((a, b) => b.amount - a.amount).map((p) => {
      const rival = sponsorClash(props.clave, props.hueco, p) as Patrocinador | null
      return { p, choca: !!rival, nota: rival ? `No compatible con ${rival.name}` : `Oferta de ${p.stars}★`, paga: money(p.amount) }
    }),
  }
})

const liga = ldef(props.clave)!.name
</script>

<template>
  <h3>Patrocinio · {{ liga }}</h3>
  <template v-if="v.actual && v.firmado">
    <div class="sp-row cur"><LogoPatrocinador :de="v.actual" grande /><div><b>{{ v.actual.name }}</b><small>+{{ money(v.actual.amount) }} por jornada</small><EfectoPatrocinador :de="v.actual" /></div></div>
    <p class="step-note" style="margin:10px 0 0"><Texto t="🔒" /> Contrato firmado para esta temporada. Podrás cambiarlo o quitarlo a partir de {{ v.proxima }}.</p>
  </template>
  <template v-else>
    <div v-if="v.actual" class="sp-row cur"><LogoPatrocinador :de="v.actual" grande /><div><b>{{ v.actual.name }}</b><small>Ahora en este hueco · +{{ money(v.actual.amount) }} por jornada</small><EfectoPatrocinador :de="v.actual" /></div><button class="btn small danger" @click="removeSponsor(clave, hueco)">Quitar</button></div>
    <p class="step-note" style="margin:10px 0 8px">
      <template v-if="v.ofertas.length">Ofertas disponibles. Cada patrocinador paga en cada jornada de esta liga. <Texto t="⚠️" /> Una vez lo eliges, no podrás cambiarlo hasta la próxima temporada.</template>
      <template v-else>No tienes ofertas libres. Llegan nuevas cada vez que tu empresa gana una estrella.</template>
    </p>
    <div class="sp-list">
      <button v-for="o in v.ofertas" :key="o.p.id" :class="['sp-row', { clash: o.choca }]" :aria-disabled="o.choca || undefined" @click="assignSponsor(clave, hueco, o.p.id)"><LogoPatrocinador :de="o.p" grande /><div><b>{{ o.p.name }}</b><small>{{ o.nota }}</small><EfectoPatrocinador :de="o.p" /></div><span class="sp-amt">+{{ o.paga }}<small>por jornada</small></span></button>
    </div>
  </template>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
