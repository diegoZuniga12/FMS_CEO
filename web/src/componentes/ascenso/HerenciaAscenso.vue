<script setup lang="ts">
import { poList } from '../../juego/competiciones/ascenso.js'
import { ldef, natKeys } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import type { VidaOMuerte } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'
import ElegirAscendido from './ElegirAscendido.vue'

/** Lo que esta temporada trae de la anterior: ascendidos, empates por resolver y play offs. */
const ligas = useJuego(() => {
  const s = temporada()
  return (natKeys(s) as string[])
    .filter((k) => s.leagues[k])
    .map((k) => {
      const L = s.leagues[k]!
      return {
        clave: k,
        corto: ldef(k)!.short,
        empate: !L.ascUp && !!L.ascTie,
        sube: L.ascUp ? fname(L.ascUp) : null,
        via: L.asc?.src === 'under' ? 'campeón de la FMS Under' : '1º del ranking',
        duelos: (poList(L) as VidaOMuerte[]).filter((p) => p.b).map((p) => ({ mio: p.a ? fname(p.a) : null, rival: fname(p.b) })),
      }
    })
    .filter((l) => l.empate || l.sube || l.duelos.length)
})
</script>

<template>
  <div v-if="ligas.length" class="asc-list">
    <template v-for="l in ligas" :key="l.clave">
      <div v-if="l.empate" class="asc-row warn"><LogoLiga :clave="l.clave" :tam="18" /> <b>{{ l.corto }}</b> · Empate a puntos en el ranking: elige quién sube <ElegirAscendido :clave="l.clave" /></div>
      <div v-else-if="l.sube" class="asc-row"><LogoLiga :clave="l.clave" :tam="18" /> <b>{{ l.corto }}</b> <span>· <Texto t="⬆️" /> Asciende</span> <b>{{ l.sube }}</b> <small class="step-note">({{ l.via }} · fijo en el line up)</small></div>
      <div v-for="(d, i) in l.duelos" :key="i" class="asc-row po"><LogoLiga :clave="l.clave" :tam="18" /> <b>{{ l.corto }}</b> <span>· <Texto t="⚔️" /> Vida o muerte:</span> <b v-if="d.mio">{{ d.mio }}</b><i v-else>elige quién</i> vs <b>{{ d.rival }}</b></div>
    </template>
  </div>
</template>
