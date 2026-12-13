<script setup lang="ts">
import { ref } from 'vue'
import { proximas } from '../../mundo/competencias'
import { fecha, fechaAbs } from '../../mundo/nucleo'
import { goat, rankingActual } from '../../mundo/rankings'
import type { Noticia, TipoNoticia } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import { showFreestyler } from '../freestylers/ficha'
import Categoria from './Categoria.vue'
import Panel from './Panel.vue'
import Persona from './Persona.vue'
import { verCompetencia, verOrganizacion } from './ventanas'

const FILTROS: [string, readonly TipoNoticia[] | null][] = [['Todo', null], ['Competencias', ['competencia', 'record']], ['Gente', ['fichaje', 'talento', 'retiro', 'musica']], ['Negocio', ['negocio', 'crisis']], ['Polémicas', ['polemica', 'medios']], ['Tu compañía', ['empresa']]]
const filtro = ref(0), grandes = ref(false)

const v = useMundo((c) => {
  const tipos = FILTROS[filtro.value]![1]
  const lista = c.m.noticias.filter((n) => (!tipos || tipos.includes(n.tipo)) && (!grandes.value || n.imp > 1))
  const pag = paginar('mu_not', lista, filas(40, 265, 5), `${filtro.value}${grandes.value}${c.m.noticias[0]?.abs}`)
  return { pag, lista: (pag.items as Noticia[]).map((n) => ({ n, cuando: fechaAbs(n.abs), va: !!(n.f || n.c || n.o) })), prox: proximas(c, filas(36, 420, 4)), top: rankingActual(c).slice(0, 3), goat: goat(c)?.txt ?? '' }
})
function abrir(n: Noticia): void {
  if (n.f) showFreestyler(n.f)
  else if (n.c) verCompetencia(n.c)
  else if (n.o) verOrganizacion(n.o)
}
</script>

<template>
  <div class="mu-cols c2">
    <Panel titulo="Noticias">
      <template #lado><Paginador :pag="v.pag" /></template>
      <div class="mu-filtros"><button v-for="(f, i) in FILTROS" :key="f[0]" :class="['seg', { on: filtro === i }]" @click="filtro = i">{{ f[0] }}</button><button :class="['seg', { on: grandes }]" :aria-pressed="grandes" @click="grandes = !grandes">Solo lo importante</button></div>
      <component :is="x.va ? 'button' : 'div'" v-for="(x, i) in v.lista" :key="i" :class="['mu-nota', `i${x.n.imp}`]" @click="abrir(x.n)"><time>{{ x.cuando }}</time><span>{{ x.n.txt }}</span></component>
      <p v-if="!v.lista.length" class="mu-vacio">Nada de esto por ahora. Las noticias salen de lo que va pasando en la escena.</p>
    </Panel>
    <div class="mu-pila">
      <Panel titulo="Lo próximo"><button v-for="x in v.prox" :key="x.k.id" class="mu-fila una" @click="verCompetencia(x.k.id)"><Categoria :t="x.k.tier" /><span class="mu-t"><b>{{ x.k.nombre }}</b></span><span class="mu-num">{{ fecha(x.dia) }}</span></button><p v-if="!v.prox.length" class="mu-vacio">No queda nada en el calendario de este año.</p></Panel>
      <Panel titulo="Los mejores ahora"><div v-for="(p, i) in v.top" :key="p.id" class="mu-fila una"><span class="mu-pos">{{ i + 1 }}</span><div class="mu-t"><Persona :id="p.id" /></div><span class="mu-num">{{ p.pts.toLocaleString('es-ES') }}</span></div><p class="mu-vacio">{{ v.goat }}</p></Panel>
    </div>
  </div>
</template>
