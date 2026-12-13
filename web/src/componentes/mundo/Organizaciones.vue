<script setup lang="ts">
import { ref } from 'vue'
import { ESTADOS, estadoRelacion } from '../../mundo/alianzas'
import { ESTRATEGIAS, TIPOS_ORG } from '../../mundo/datos/textos'
import { dineroK, mesDe } from '../../mundo/nucleo'
import { compsDe } from '../../mundo/organizaciones'
import type { Organizacion } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Escudo from './Escudo.vue'
import Panel from './Panel.vue'
import { verOrganizacion } from './ventanas'

const cerradas = ref(false)
const v = useMundo((c) => {
  const yo = c.m.cia.prest
  const lista = c.m.orgs.filter((o) => o.activa !== cerradas.value).sort((a, b) => b.prest - a.prest)
  const pag = paginar('mu_org', lista, filas(42, 240, 5), String(cerradas.value))
  return {
    pag, puesto: c.m.orgs.filter((o) => o.activa && o.prest > yo).length + 1, de: c.m.orgs.filter((o) => o.activa).length + 1, hay: c.m.orgs.some((o) => !o.activa), mes: mesDe(c.dia),
    lista: (pag.items as Organizacion[]).map((o) => ({ o, sub: `${TIPOS_ORG[o.tipo]}, ${o.pais}`, n: compsDe(c, o.id).length, caja: dineroK(o.caja), rel: ESTADOS[estadoRelacion(c, o.id)], estr: ESTRATEGIAS[o.estr], fin: o.cerrada ? `${o.cerrada.a}: ${o.cerrada.por}` : o.objetivo })),
  }
})
</script>

<template>
  <Panel titulo="Organizaciones">
  <template #lado><div class="mu-filtros"><span>Tu compañía es la número {{ v.puesto }} de {{ v.de }} por prestigio.</span><button v-if="v.hay || cerradas" :class="['seg', { on: cerradas }]" @click="cerradas = !cerradas">Las que cerraron</button><span class="mu-der"><Paginador :pag="v.pag" /></span></div></template>
  <table class="mu-tabla">
    <thead><tr><th>Organización</th><th>Prestigio</th><th>Popularidad</th><th>Seriedad</th><th>Caja</th><th>Competencias</th><th>Representa</th><th class="iz">Contigo</th><th class="iz">{{ cerradas ? 'Por qué cerró' : 'Qué busca ahora' }}</th></tr></thead>
    <tbody><tr v-for="x in v.lista" :key="x.o.id" class="va" tabindex="0" @click="verOrganizacion(x.o.id)" @keydown.enter="verOrganizacion(x.o.id)">
      <td><span class="mu-nombre"><Escudo :siglas="x.o.siglas" :color="x.o.color" :tam="30" /><span><b>{{ x.o.nombre }}</b><small>{{ x.sub }}</small></span></span></td>
      <td><b>{{ Math.round(x.o.prest) }}</b></td><td>{{ Math.round(x.o.pop) }}</td><td>{{ Math.round(x.o.fiab) }}</td><td :class="{ 'mu-mal': x.o.caja < 0 }">{{ x.caja }}</td><td>{{ x.n }}</td><td>{{ x.o.talento.length }}</td><td class="iz">{{ x.rel }}</td><td class="iz corta" :title="x.fin" style="max-width:290px">{{ x.fin }}</td>
    </tr></tbody>
  </table>
  </Panel>
</template>
