<script setup lang="ts">
import { poList, poRemove } from '../../juego/competiciones/ascenso.js'
import { fname } from '../../juego/nucleo/estado.js'
import { isWSF } from '../../juego/simulacion/ligas.js'
import { poOpenManual } from './ventanas'
import type { VidaOMuerte } from '../../tipos'
import { estado, freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'
import ElegirAscendido from './ElegirAscendido.vue'
import ElegirDuelo from './ElegirDuelo.vue'

/** Quién asciende a esta liga y sus play offs de «Vida o muerte». */
const props = defineProps<{ clave: string }>()

const v = useJuego(() => {
  const L = temporada().leagues[props.clave]!
  const duelos = (poList(L) as VidaOMuerte[]).filter((p) => p.b)
  return {
    sinPlaza: !!L.asc?.noUp,
    sube: L.ascUp ? fname(L.ascUp) : null,
    via: L.asc?.src === 'under' ? 'como campeón de la FMS Under' : 'como 1º del ranking de ascenso',
    empate: !!L.ascTie,
    cuenta: isWSF(props.clave) ? ' y cuenta como batalla de extraplayer' : ' (como una exhibición)',
    duelos: duelos.map((p, i) => ({
      n: (i + 1) as 1 | 2,
      titulo: `⚔️ Vida o muerte${L.po2 ? ` ${i + 1}` : ''}`,
      auto: !!p.auto,
      mio: p.a ? freestyler(p.a) : null,
      rival: freestyler(p.b!),
    })),
  }
})

function anadir(): void {
  estado().ui.poM = null
  poOpenManual(props.clave)
}
</script>

<template>
  <div class="spk-box asc-box">
    <div v-if="v.sinPlaza" class="asc-row"><span><Texto t="⬆️" /> En el formato de 11 jornadas, el campeón y el finalista de la FMS Under juegan el Vida o muerte contra el 10º y el 9º.</span></div>
    <div v-else-if="v.sube" class="asc-row"><Texto t="⬆️" /> <b>{{ v.sube }}</b> asciende {{ v.via }}: está fijo en el line up.</div>
    <div v-else-if="v.empate" class="asc-row warn"><span><Texto t="⬆️" /> Empate en el ranking: elige quién sube</span> <ElegirAscendido :clave="clave" /></div>

    <div v-for="d in v.duelos" :key="d.n" class="po-box">
      <div class="po-h"><span><Texto :t="d.titulo" /></span> <small>{{ d.auto ? '(viene del ascenso)' : '(manual)' }}</small><template v-if="!d.auto">{{ ' ' }}<button class="btn small ghost" @click="poRemove(clave)">Quitar</button></template></div>
      <div class="po-vs">
        <template v-if="d.mio"><Avatar :de="d.mio" :tam="30" /> <b>{{ d.mio.name }}</b></template><template v-else><span class="po-q">?</span> <i>elige quién de tu line up</i></template>
        <span class="vs">vs</span> <b>{{ d.rival.name }}</b> <Avatar :de="d.rival" :tam="30" />
      </div>
      <ElegirDuelo v-if="d.auto" :clave="clave" :n="d.n" />
      <small class="step-note">Es la primera batalla de la J1{{ v.cuenta }}. Si gana {{ d.rival.name }}, entra en la liga en lugar de su rival.</small>
    </div>
    <div v-if="!v.duelos.length" class="po-box off"><button class="btn small" @click="anadir"><Texto t="⚔️ Añadir un Vida o muerte" /></button> <small class="step-note">Opcional: un play off en la J1 entre uno de tu line up y un aspirante.</small></div>
  </div>
</template>
