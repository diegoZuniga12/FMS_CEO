<script setup lang="ts">
import { palmaresComps } from '../../juego/simulacion/titulos.js'
import { isPC, paginar, pcFit } from '../../pantallas/pc.js'
import type { Competicion } from '../../tipos'
import { useJuego } from '../../vue/juego'
import Paginador from '../comunes/Paginador.vue'
import Pestanas from '../comunes/Pestanas.vue'
import TarjetaCompeticion from './TarjetaCompeticion.vue'

/** Los campeones de cada competición de la partida. */
const GRUPOS = [
  { clave: 'g0', titulo: 'FMS', tipos: ['fms', 'intl', 'fu'] },
  { clave: 'g1', titulo: 'Red Bull Batalla', tipos: ['rb', 'rbi'] },
  { clave: 'g2', titulo: 'Competiciones under', tipos: ['under'] },
]

const competiciones = palmaresComps() as Competicion[]
const grupos = GRUPOS.map((g) => ({ ...g, competiciones: competiciones.filter((c) => g.tipos.includes(c.kind)) }))
const enPc = useJuego(() => isPC())

const ANCHO_TARJETA = 170, ALTO_TARJETA = 184, ALTO_OCUPADO = 235, HUECO = 10
const paginas = useJuego(() => grupos.map((g) => {
  const { items, ...pag } = paginar(`palm_${g.clave}`, g.competiciones, pcFit(ANCHO_TARJETA, ALTO_TARJETA, ALTO_OCUPADO, 0, HUECO), '')
  return { clave: g.clave, pag, competiciones: items as Competicion[] }
}))
</script>

<template>
  <div class="detail-head"><h1>Palmarés</h1></div>
  <p class="step-note" :style="enPc ? 'margin-bottom:10px' : undefined">Los campeones de cada competición en tu partida. Toca una para ver el ranking de títulos.</p>
  <Pestanas v-if="enPc" id="palm" :pestanas="GRUPOS">
    <template v-for="g in paginas" :key="g.clave" #[g.clave]><div class="pal-grid"><TarjetaCompeticion v-for="c in g.competiciones" :key="c.key" :de="c" /></div><div class="pc-pagerow"><Paginador :pag="g.pag" /></div></template>
  </Pestanas>
  <template v-for="g in grupos" v-else :key="g.clave">
    <div class="section-title"><h2>{{ g.titulo }}</h2></div>
    <div class="pal-grid"><TarjetaCompeticion v-for="c in g.competiciones" :key="c.key" :de="c" /></div>
  </template>
</template>
