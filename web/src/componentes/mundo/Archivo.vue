<script setup lang="ts">
import { computed, ref } from 'vue'
import { fechaAbs } from '../../mundo/nucleo'
import { goat, MINIMO_SALON } from '../../mundo/rankings'
import type { Noticia } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Panel from './Panel.vue'
import Persona from './Persona.vue'

interface Rey { a: number; id: string }
const anio = ref(0)
const v = useMundo((c) => {
  const anios = [...new Set(c.m.archivo.map((n) => Math.floor(n.abs / 366)))].sort((a, b) => b - a)
  const cual = anios.includes(anio.value) ? anio.value : (anios[0] ?? c.anio)
  const hechos = c.m.archivo.filter((n) => Math.floor(n.abs / 366) === cual && n.imp > 1).reverse()
  const pag = paginar('mu_arc', hechos, filas(46, 245, 5), `${cual}${hechos.length}`)
  const salon = paginar('mu_sal', [...c.m.salon].reverse(), 4, String(c.m.salon.length))
  const rec = paginar('mu_rec', c.m.records, 4, String(c.m.records.length))
  const reyes: Rey[] = [...c.m.rankings].reverse().map((r) => ({ a: r.a, id: r.top[0]?.[0] ?? '' })).filter((r) => r.id)
  const numeros = paginar('mu_rey', reyes, 3, String(reyes.length))
  return { anios, cual, pag, salon, hechos: (pag.items as Noticia[]).map((n) => ({ n, cuando: fechaAbs(n.abs) })), miembros: salon.items as typeof c.m.salon, rec, marcas: rec.items as typeof c.m.records, numeros, reyes: numeros.items as Rey[], goat: goat(c) }
})
const debate = computed(() => [v.value.goat?.primero, v.value.goat?.segundo].filter((x) => !!x))
</script>

<template>
  <div class="mu-cols c3">
    <Panel titulo="Año a año">
      <template #lado><select v-if="v.anios.length" :value="v.cual" aria-label="Año" @change="anio = Number(($event.target as HTMLSelectElement).value)"><option v-for="a in v.anios" :key="a">{{ a }}</option></select><Paginador :pag="v.pag" /></template>
      <div v-for="(x, i) in v.hechos" :key="i" :class="['mu-nota', `i${x.n.imp}`]"><time>{{ x.cuando.slice(0, -5) }}</time><span>{{ x.n.txt }}</span></div>
      <p v-if="!v.hechos.length" class="mu-vacio">Aquí queda escrito lo más importante de cada temporada.</p>
    </Panel>
    <div class="mu-pila">
      <Panel titulo="¿Quién es el GOAT?"><p class="mu-vacio" style="color:var(--white)">{{ v.goat?.txt }}</p><div v-for="p in debate" :key="p.id" class="mu-fila una"><div class="mu-t"><Persona :id="p.id" :tam="38" :dato="p.partes.slice().sort((a, b) => b.v - a.v)[0]?.txt" /></div><span class="mu-num mu-oro">{{ p.pts.toLocaleString('es-ES') }}<small>legado</small></span></div></Panel>
      <Panel titulo="Salón de la Fama" :nota="v.salon.total ? `${v.salon.total} ${v.salon.total === 1 ? 'nombre' : 'nombres'}` : ''">
        <template #lado><Paginador :pag="v.salon" /></template>
        <div v-for="s in v.miembros" :key="s.f" class="mu-fila una"><div class="mu-t"><Persona :id="s.f" :dato="`Entró en ${s.a}`" /></div><span class="mu-num mu-oro">{{ Math.round(s.legado) }}<small>legado</small></span></div>
        <p v-if="!v.miembros.length" class="mu-vacio">Se entra al retirarse, o pasados los 37 años, con {{ MINIMO_SALON }} puntos de legado o más.</p>
      </Panel>
    </div>
    <div class="mu-pila">
      <Panel titulo="Récords"><template #lado><Paginador :pag="v.rec" /></template><div v-for="r in v.marcas" :key="r.clave" class="mu-fila"><div class="mu-t"><b>{{ r.txt.charAt(0).toUpperCase() }}{{ r.txt.slice(1) }}</b><small>{{ r.a }}</small></div></div><p v-if="!v.marcas.length" class="mu-vacio">Se irán apuntando según se batan.</p></Panel>
      <Panel titulo="Números uno"><template #lado><Paginador :pag="v.numeros" /></template><div v-for="r in v.reyes" :key="r.a" class="mu-fila una"><span class="mu-num">{{ r.a }}</span><div class="mu-t"><Persona :id="r.id" /></div></div><p v-if="!v.reyes.length" class="mu-vacio">El primero saldrá al terminar esta temporada.</p></Panel>
    </div>
  </div>
</template>
