<script setup lang="ts">
import { poList } from '../../juego/competiciones/ascenso.js'
import { isWS, ldef } from '../../juego/datos/constantes.js'
import { leagueSponsors, sponsorSlotLimit } from '../../juego/economia/patrocinadores.js'
import { lgSize } from '../../juego/simulacion/ligas.js'
import { spkList, spkSlots } from '../../juego/staff/hosts.js'
import { jdList } from '../../juego/staff/jurados.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { isPC } from '../../pantallas/pc.js'
import type { Liga, VidaOMuerte } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import CajaAscenso from '../ascenso/CajaAscenso.vue'
import CabeceraLiga from '../comunes/CabeceraLiga.vue'
import Pestanas, { type Pestana } from '../comunes/Pestanas.vue'
import Patrocinadores from '../patrocinio/Patrocinadores.vue'
import Sedes from '../sedes/Sedes.vue'
import { tieneSedes } from '../sedes/sedes'
import ElegirDj from '../staff/ElegirDj.vue'
import ElegirHost from '../staff/ElegirHost.vue'
import ElegirJurado from '../staff/ElegirJurado.vue'
import Fichajes from './Fichajes.vue'
import { volverA } from './volver'

const props = defineProps<{ clave: string }>()

const JUECES = 5

const conSedes = tieneSedes(props.clave)
const conAscenso = !isWS(props.clave)

const ascensoPendiente = (L: Liga): boolean => (poList(L) as VidaOMuerte[]).some((p) => p.b && !p.a) || (!!L.ascTie && !L.ascUp)

function pestanasDe(L: Liga): Pestana[] {
  const cuenta = (clave: string, titulo: string, hay: number, de: number, completa = hay >= de): Pestana => ({ clave, titulo, cuenta: `${hay}/${de}`, completa })
  const huecos: number = sponsorSlotLimit()
  const firmados = leagueSponsors(props.clave).slice(0, huecos).filter(Boolean).length
  const hosts = spkList(L).length
  return [
    cuenta('fichajes', 'Fichajes', L.competitors.length, lgSize(props.clave, temporada())),
    cuenta('host', 'Host', hosts, spkSlots(props.clave), hosts > 0),
    cuenta('dj', 'DJ', L.dj ? 1 : 0, 1),
    cuenta('jurado', 'Jurado', jdList(temporada(), props.clave).length, JUECES),
    cuenta('spons', 'Patrocinadores', firmados, huecos, firmados > 0),
    ...(conSedes ? [{ clave: 'sedes', titulo: 'Sedes' }] : []),
    ...(conAscenso ? [{ clave: 'vom', titulo: 'Vida o muerte', cuenta: ascensoPendiente(L) ? '!' : null }] : []),
  ]
}

const v = useJuego(() => {
  const s = temporada()
  return {
    titulo: `${ldef(props.clave)!.name} ${s.year}`,
    volver: volverA(),
    enPC: isPC(),
    pestanas: pestanasDe(s.leagues[props.clave]!),
  }
})
</script>

<template>
  <div :class="{ 'pc-lghead': v.enPC }">
    <div class="back-link" @click="goto(v.volver.vista)">‹ {{ v.volver.nombre }}</div>
    <CabeceraLiga :clave="clave" :titulo="v.titulo" />
  </div>
  <Pestanas v-if="v.enPC" :id="`lg_${clave}`" :pestanas="v.pestanas">
    <template #fichajes><Fichajes :clave="clave" /></template>
    <template #host><ElegirHost :clave="clave" /></template>
    <template #dj><ElegirDj :clave="clave" /></template>
    <template #jurado><ElegirJurado :clave="clave" /></template>
    <template #spons><Patrocinadores :clave="clave" /></template>
    <template #sedes><Sedes :clave="clave" /></template>
    <template #vom><CajaAscenso :clave="clave" /></template>
  </Pestanas>
  <template v-else>
    <Patrocinadores :clave="clave" />
    <ElegirHost :clave="clave" />
    <ElegirDj :clave="clave" />
    <ElegirJurado :clave="clave" />
    <CajaAscenso v-if="conAscenso" :clave="clave" />
    <Fichajes :clave="clave" />
    <Sedes v-if="conSedes" :clave="clave" />
  </template>
</template>
