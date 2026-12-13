<script setup lang="ts">
import { isWS } from '../../juego/datos/constantes.js'
import { ensureWSOffers, fxOn, leagueSponsors, spLocked, sponsorIncome, sponsorSlotLimit, spPool } from '../../juego/economia/patrocinadores.js'
import { money } from '../../juego/nucleo/fechas.js'
import { contexto } from '../../mundo/conexion'
import { empujes } from '../../mundo/fms'
import { openSponsorSlot } from '../../pantallas/economia/patrocinadores.js'
import type { Patrocinador } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import LogoPatrocinador from './LogoPatrocinador.vue'

const props = defineProps<{ clave: string }>()

/** Lo que el trabajo de la compañía sube o baja lo que pagan las marcas de esta liga. */
function compania(): string {
  const c = contexto(), k = c.m.comps.find((x) => x.enlace === props.clave)
  const n = k ? Math.round(empujes(c, k).patrocinio.v * 100) : 0
  return n ? `${n > 0 ? '+' : '−'}${Math.abs(n)} % por tu compañía` : ''
}
const v = useJuego(() => {
  if (isWS(props.clave)) ensureWSOffers()
  const firmados = leagueSponsors(props.clave) as (Patrocinador | null)[]
  const limite: number = sponsorSlotLimit()
  return {
    limite,
    compania: compania(),
    ocupados: firmados.slice(0, limite).filter(Boolean).length,
    ingresos: money(sponsorIncome(props.clave)),
    ofertas: spPool(props.clave).length as number,
    huecos: firmados.map((p, i) => ({
      bloqueado: i >= limite,
      p,
      nombre: p ? `${p.name}${fxOn(p, props.clave) ? ' ⚡' : ''}` : '',
      detalle: p ? `+${money(p.amount)} / jornada${spLocked(p) ? ` · 🔒 hasta ${temporada().year + 1}` : ''}` : '',
    })),
  }
})
</script>

<template>
  <div class="sp-box">
    <div class="sp-head"><b>Patrocinadores</b> <span class="step-note">{{ v.ocupados }}/{{ v.limite }} · +{{ v.ingresos }} por jornada<template v-if="v.compania"> · {{ v.compania }}</template></span><span v-if="v.ofertas" class="sp-pool">{{ v.ofertas }} oferta{{ v.ofertas > 1 ? 's' : '' }} disponible{{ v.ofertas > 1 ? 's' : '' }}</span></div>
    <div class="sp-slots">
      <template v-for="(h, i) in v.huecos" :key="i">
        <div v-if="h.bloqueado" class="sp-slot locked"><span class="sp-plus"><Texto t="🔒" /></span><span><b>Bloqueado</b><small>Se abre la próxima temporada</small></span></div>
        <button v-else-if="h.p" class="sp-slot on" @click="openSponsorSlot(clave, i)"><LogoPatrocinador :de="h.p" /><span><b><Texto :t="h.nombre" /></b><small><Texto :t="h.detalle" /></small></span></button>
        <button v-else class="sp-slot" @click="openSponsorSlot(clave, i)"><span class="sp-plus">+</span><span><b>Hueco libre</b><small>{{ v.ofertas ? 'Elige un patrocinador' : 'Sin ofertas (llegan al ganar una estrella)' }}</small></span></button>
      </template>
    </div>
  </div>
</template>
