<script setup lang="ts">
import { grandesRivalidades } from '../../mundo/cruces'
import { hoy } from '../../mundo/nucleo'
import { NOMBRE_RELACION } from '../../mundo/registro'
import type { Reaccion, Streamer } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import { showFreestyler } from '../freestylers/ficha'
import Medidor from './Medidor.vue'
import Panel from './Panel.vue'

const QUE_HACE = { analisis: 'Análisis', reaccion: 'Reacciones', humor: 'Humor', polemica: 'Polémica' } as const
const COMO_ES = { critico: 'nada fácil de contentar', entusiasta: 'de los que animan', neutral: 'con criterio propio', provocador: 'de los que pinchan' } as const

const v = useMundo((c) => {
  const gente = [...c.m.streamers].sort((a, b) => b.aud - a.aud)
  const canal = new Map(gente.map((s) => [s.id, s.nombre]))
  const reac = paginar('mu_reac', c.m.reacciones, filas(58, 210, 4), String(c.m.reacciones.length))
  const str = paginar('mu_str', gente, filas(47, 210, 4), String(gente.length))
  return {
    reac, str,
    dicho: (reac.items as Reaccion[]).map((x) => ({ x, quien: canal.get(x.s) ?? 'Un canal que ya cerró', hace: hoy(c) - x.abs })),
    canales: (str.items as Streamer[]).map((s) => ({ s, sub: `${QUE_HACE[s.contenido]}, ${COMO_ES[s.per]}. ${s.pais}`, conoc: Math.round(s.conoc) })),
    piques: grandesRivalidades(c, filas(47, 365, 3)).map((d) => ({ ...d, que: d.tipo ? NOMBRE_RELACION[d.tipo as keyof typeof NOMBRE_RELACION] : 'Pique' })),
    paises: [...c.m.mercados].sort((a, b) => b.interes - a.interes).slice(0, 8).map((x) => ({ x, nota: x.saturacion > 60 ? 'demasiados eventos' : x.saturacion > 35 ? 'bien servido' : 'con hueco' })),
  }
})
const cuando = (d: number): string => (d < 1 ? 'hoy' : d === 1 ? 'ayer' : d < 60 ? `hace ${d} días` : `hace ${Math.round(d / 30.5)} meses`)
</script>

<template>
  <div class="mu-cols c3">
    <Panel titulo="Lo que se dice">
      <template #lado><Paginador :pag="v.reac" /></template>
      <div v-for="(r, i) in v.dicho" :key="i" class="mu-fila" :title="r.x.por"><span :class="['mu-tono', r.x.tono > 0.15 ? 'bien' : r.x.tono < -0.15 ? 'mal' : '']"></span><div class="mu-t"><b>{{ r.x.txt }}</b><small>{{ r.quien }}, {{ cuando(r.hace) }}: {{ r.x.por }}</small></div></div>
      <p v-if="!v.dicho.length" class="mu-vacio">Los canales hablan después de cada evento, y se acuerdan de lo que vieron antes.</p>
    </Panel>
    <Panel titulo="Canales">
      <template #lado><Paginador :pag="v.str" /></template>
      <div v-for="x in v.canales" :key="x.s.id" class="mu-fila una"><div class="mu-t"><b>{{ x.s.nombre }}</b><small>{{ x.sub }}</small></div><span class="mu-num">{{ Math.round(x.s.aud) }} K<small :class="x.s.crec < 0 ? 'mu-mal' : x.s.crec > 0.04 ? 'mu-bien' : ''">{{ x.s.crec > 0 ? '+' : '' }}{{ x.s.crec.toFixed(1).replace('.', ',') }} %</small></span><span class="mu-num">{{ x.conoc }}<small>criterio</small></span></div>
    </Panel>
    <div class="mu-pila">
      <Panel titulo="Rivalidades">
        <div v-for="d in v.piques" :key="d.a + d.b" class="mu-fila una"><div class="mu-t"><b>{{ d.txt }}</b><small>{{ d.que }}, tensión {{ Math.round(d.riv) }}</small></div><button class="btn small" @click="showFreestyler(d.a)">Ficha</button></div>
        <p v-if="!v.piques.length" class="mu-vacio">Aún no hay ninguna grande. Nacen de finales ajustadas y votaciones discutidas.</p>
      </Panel>
      <Panel titulo="Interés por país"><Medidor v-for="p in v.paises" :key="p.x.pais" :nombre="p.x.pais" :v="p.x.interes" :texto="`${Math.round(p.x.interes)}, ${p.nota}`" /></Panel>
    </div>
  </div>
</template>
