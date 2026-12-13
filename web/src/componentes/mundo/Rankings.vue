<script setup lang="ts">
import { computed, ref } from 'vue'
import { edad } from '../../mundo/nucleo'
import { rankingActual, rankingLegado, rankingTemporada, type Parte, type Puesto } from '../../mundo/rankings'
import type { Ctx } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Panel from './Panel.vue'
import Persona from './Persona.vue'

type Cual = 'actual' | 'temporada' | 'legado'
const CUALES: [Cual, string, string][] = [['actual', 'Ahora mismo', 'Quién está mejor hoy. Sube y baja cada semana.'], ['temporada', 'Esta temporada', 'Tres puntos por victoria y doce por título.'], ['legado', 'De siempre', 'Lo que cada cual deja en la historia. No baja nunca, ni al retirarse.']]
const cual = ref<Cual>('actual'), pais = ref(''), elegido = ref('')

function lista(c: Ctx): Puesto[] {
  const de = (id: string): boolean => !pais.value || c.persona(id)?.country === pais.value
  if (cual.value === 'actual') return rankingActual(c, (f) => !pais.value || f.country === pais.value).slice(0, 100)
  if (cual.value === 'legado') return rankingLegado(c, 100).filter((p) => de(p.id))
  return rankingTemporada(c).filter((p) => de(p.id)).slice(0, 100).map((p) => ({ id: p.id, pts: p.pts, partes: [{ txt: `${p.v} victorias en ${p.b} batallas`, v: p.v * 3 }, { txt: `${p.ti} títulos`, v: p.ti * 12 }] }))
}
const v = useMundo((c) => {
  const todos = lista(c)
  const pag = paginar('mu_rank', todos.map((p, i) => ({ ...p, n: i + 1 })), filas(48, 240, 5), `${cual.value}${pais.value}`)
  const anterior = new Map((c.m.rankings.at(-1)?.top ?? []).map(([id], i) => [id, i + 1]))
  return {
    todos, pag, paises: [...new Set(c.gente.map((f) => f.country))].sort(),
    filas: (pag.items as (Puesto & { n: number })[]).map((p) => { const k = c.m.carreras[p.id]!, f = c.persona(p.id); return { p, dato: `${f?.country}, ${k.retiro ? `se retiró en ${k.retiro.a}` : `${edad(k, c.anio)} años`}`, nivel: f?.nivel ?? 0, mueve: cual.value === 'actual' && !pais.value && anterior.has(p.id) ? anterior.get(p.id)! - p.n : null } }),
  }
})
const mirado = computed<{ id: string; pts: number; partes: Parte[] } | undefined>(() => v.value.todos.find((p) => p.id === elegido.value) ?? v.value.todos[0])
</script>

<template>
  <div class="mu-cols c2">
    <Panel titulo="Los mejores">
      <template #lado><Paginador :pag="v.pag" /></template>
      <div class="mu-filtros"><button v-for="[q, t] in CUALES" :key="q" :class="['seg', { on: cual === q }]" @click="cual = q">{{ t }}</button><select v-model="pais" aria-label="País"><option value="">Todos los países</option><option v-for="p in v.paises" :key="p">{{ p }}</option></select></div>
      <div v-for="x in v.filas" :key="x.p.id" :class="['mu-fila una', { elegida: mirado?.id === x.p.id }]">
        <span class="mu-pos">{{ x.p.n }}</span><div class="mu-t"><Persona :id="x.p.id" :dato="x.dato" /></div><span v-if="x.mueve != null" :class="['mu-num', x.mueve > 0 ? 'mu-bien' : x.mueve < 0 ? 'mu-mal' : '']" title="Puestos ganados o perdidos desde el año pasado">{{ x.mueve > 0 ? '+' : '' }}{{ x.mueve || '=' }}</span><span class="mu-num">{{ x.p.pts.toLocaleString('es-ES') }}</span><button class="btn small" @click="elegido = x.p.id">Por qué</button>
      </div>
      <p v-if="!v.filas.length" class="mu-vacio">Todavía no hay nadie en esta lista.</p>
    </Panel>
    <Panel v-if="mirado" titulo="De dónde salen los puntos" :nota="`${mirado.pts.toLocaleString('es-ES')} en total`">
      <div style="padding:8px 0"><Persona :id="mirado.id" :tam="44" /></div>
      <div class="mu-razones"><div v-for="q in mirado.partes" :key="q.txt"><span>{{ q.txt }}</span><b>{{ q.v.toLocaleString('es-ES') }}</b></div></div>
      <p class="mu-vacio">{{ CUALES.find((x) => x[0] === cual)![2] }}</p>
    </Panel>
  </div>
</template>
