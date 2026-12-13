<script setup lang="ts">
import { LEAGUES, natKeys } from '../../juego/datos/constantes.js'
import { leagueSponsors, sponsorSlotLimit, spPool } from '../../juego/economia/patrocinadores.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { isPC, pcSetTab } from '../../pantallas/pc.js'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'

/** Solo sale si hay ofertas y algún hueco donde ponerlas. */
const v = useJuego(() => {
  const ofertas: number = spPool('').length
  const huecos: number = sponsorSlotLimit()
  const hayHueco = (natKeys(temporada()) as string[]).some((k) => leagueSponsors(k).slice(0, huecos).some((x: unknown) => !x))
  return ofertas && hayHueco ? { ofertas, huecos } : null
})

function colocar(): void {
  const clave = temporada().activeKeys[0] ?? LEAGUES[0]!.key
  goto('league', { key: clave })
  if (isPC()) pcSetTab(`lg_${clave}`, 'spons')
}
</script>

<template>
  <button v-if="v" class="btn small pre-ofertas" :title="`Cada FMS activa admite ${v.huecos} patrocinador${v.huecos > 1 ? 'es' : ''}${v.huecos < 3 ? ' (3 desde la 2ª temporada)' : ''}`" @click="colocar"><Texto t="🤝" /> Colocar {{ v.ofertas }} oferta{{ v.ofertas > 1 ? 's' : '' }} de patrocinio</button>
</template>
