<script setup lang="ts">
import { ref } from 'vue'
import { YO, fecha, nombreDe, nombreOrg } from '../../mundo/nucleo'
import type { Competencia, Ctx } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Categoria from './Categoria.vue'
import Escudo from './Escudo.vue'
import Panel from './Panel.vue'
import { verCompetencia } from './ventanas'

type Orden = 'prest' | 'pop' | 'cred' | 'nivel'
const ORDENES: [Orden, string][] = [['prest', 'Prestigio'], ['pop', 'Popularidad'], ['cred', 'Credibilidad'], ['nivel', 'Nivel']]
const orden = ref<Orden>('prest'), pais = ref('')

function cuando(c: Ctx, k: Competencia): string {
  const { ed } = k
  if (!ed || ed.a !== c.anio) return k.enlace ? 'Según tu temporada' : 'Sin fecha'
  if (ed.cancelada) return 'Cancelada'
  return ed.fin ? 'Ya celebrada' : fecha(ed.dias[Math.min(ed.i, ed.dias.length - 1)]!)
}
const v = useMundo((c) => {
  const activas = c.m.comps.filter((k) => k.activa)
  const lista = activas.filter((k) => !pais.value || (pais.value === 'int' ? !k.pais : pais.value === 'yo' ? k.org === YO : k.pais === pais.value)).sort((a, b) => b[orden.value] - a[orden.value])
  const pag = paginar('mu_comp', lista, filas(42, 240, 5), `${pais.value}${orden.value}`)
  return {
    pag, paises: [...new Set(activas.flatMap((k) => k.pais ?? []))].sort(), inicio: (pag.desde as number) || 1,
    lista: (pag.items as Competencia[]).map((k) => ({ k, donde: k.pais ?? 'Internacional', org: nombreOrg(c, k.org), mia: k.org === YO, camp: nombreDe(c, k.hist.at(-1)?.camp), cuando: cuando(c, k), va: Math.round(k.prest - (k.hist.at(-2)?.prest ?? k.prest)) })),
  }
})
</script>

<template>
  <Panel titulo="Competencias">
  <template #lado><div class="mu-filtros"><select v-model="pais" aria-label="De dónde"><option value="">Toda la escena</option><option value="yo">Solo las tuyas</option><option value="int">Internacionales</option><option v-for="p in v.paises" :key="p" :value="p">{{ p }}</option></select><span>Ordenar por</span><button v-for="[q, t] in ORDENES" :key="q" :class="['seg', { on: orden === q }]" @click="orden = q">{{ t }}</button><span class="mu-der"><Paginador :pag="v.pag" /></span></div></template>
  <table class="mu-tabla">
    <thead><tr><th>Competencia</th><th class="iz">Categoría</th><th>Prestigio</th><th>Popularidad</th><th>Credibilidad</th><th>Nivel</th><th class="iz">Organiza</th><th class="iz">Último campeón</th><th>Próxima fecha</th></tr></thead>
    <tbody><tr v-for="x in v.lista" :key="x.k.id" class="va" tabindex="0" @click="verCompetencia(x.k.id)" @keydown.enter="verCompetencia(x.k.id)">
      <td><span class="mu-nombre"><Escudo :siglas="x.k.siglas" :color="x.k.color" :tam="30" /><span><b>{{ x.k.nombre }}</b><small>{{ x.donde }}</small></span></span></td>
      <td class="iz"><Categoria :t="x.k.tier" /></td><td><b>{{ Math.round(x.k.prest) }}</b> <small v-if="x.va" :class="x.va < 0 ? 'mu-mal' : 'mu-bien'">{{ x.va > 0 ? '+' : '' }}{{ x.va }}</small></td><td>{{ Math.round(x.k.pop) }}</td><td>{{ Math.round(x.k.cred) }}</td><td>{{ Math.round(x.k.nivel) || '—' }}</td>
      <td :class="['iz corta', { 'mu-oro': x.mia }]">{{ x.org }}</td><td class="iz corta">{{ x.camp }}</td><td>{{ x.cuando }}</td>
    </tr></tbody>
  </table>
  <p v-if="!v.lista.length" class="mu-vacio">No hay ninguna con este filtro.</p>
  </Panel>
</template>
