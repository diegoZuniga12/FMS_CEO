<script setup lang="ts">
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { isPC, paginar } from '../../pantallas/pc.js'
import type { Noticia, Temporada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import Paginador from '../comunes/Paginador.vue'
import { desdeNoticia } from '../comunes/texto-rico'
import TextoRico from '../comunes/TextoRico.vue'
import Panel from '../mundo/Panel.vue'

const CUANTAS = 25
/** La más larga ocupa tres líneas; se cuenta con ella para no pasarse nunca. */
const ALTO_NOTICIA = 64
const MINIMO = 3
/** Cabecera y márgenes; con la temporada en marcha, además, las próximas fechas. */
const ALTO_FIJO = 185
const ALTO_FECHAS = 215

/** Las que caben sin alargar la página. */
function caben(s: Temporada): number {
  const ocupado = ALTO_FIJO + (s.phase === 'live' ? ALTO_FECHAS : 0)
  return Math.max(MINIMO, Math.floor((window.innerHeight - ocupado) / ALTO_NOTICIA))
}

const v = useJuego(() => {
  const s = temporada()
  const pag = paginar('news', s.log.slice(0, isPC() ? CUANTAS : caben(s)), caben(s), `${s.year}|${s.log.length}`)
  return { pag, noticias: (pag.items as Noticia[]).map((n) => ({ dia: fmtDay(s.year, Math.max(0, n.day)), tipo: n.type, texto: desdeNoticia(n.text) })) }
})
</script>

<template>
  <Panel titulo="Noticias">
    <template #lado><Paginador :pag="v.pag" /></template>
    <ul v-if="v.noticias.length" class="sucesos">
      <li v-for="(n, i) in v.noticias" :key="i" :class="n.tipo"><time>{{ n.dia }}</time><span><TextoRico :de="n.texto" /></span></li>
    </ul>
    <p v-else class="step-note">Aún no ha pasado nada.</p>
  </Panel>
</template>
