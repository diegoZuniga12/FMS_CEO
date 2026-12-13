<script setup lang="ts">
import { ESTADOS, estadoRelacion, reunirse, TRATOS } from '../../mundo/alianzas'
import { ESTRATEGIAS } from '../../mundo/datos/textos'
import { fechaAbs } from '../../mundo/nucleo'
import type { Ctx, Organizacion } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, hacer, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Escudo from '../mundo/Escudo.vue'
import Panel from '../mundo/Panel.vue'
import { verOrganizacion } from '../mundo/ventanas'
import { verTratos } from './ventanas'

const MALAS = ['conflicto', 'rival', 'competencia'], BUENAS = ['confianza', 'estrategica', 'oficial']
function filaDe(c: Ctx, o: Organizacion): { o: Organizacion; v: number; e: string; tono: string; contacto: boolean; sub: string } {
  const r = c.m.cia.rel[o.id], e = estadoRelacion(c, o.id)
  return { o, v: Math.round(r?.v ?? 0), e: ESTADOS[e], tono: MALAS.includes(e) ? 'mal' : BUENAS.includes(e) ? 'bien' : '', contacto: !!r?.contacto, sub: `${o.pais}. ${ESTRATEGIAS[o.estr]}` }
}
const v = useMundo((c) => {
  const { rel } = c.m.cia
  const orgs = c.m.orgs.filter((o) => o.activa).sort((a, b) => (rel[b.id]?.tratos.length ?? 0) - (rel[a.id]?.tratos.length ?? 0) || (rel[b.id]?.v ?? 0) - (rel[a.id]?.v ?? 0) || b.prest - a.prest)
  const pag = paginar('emp_ali', orgs, filas(45, 212), String(orgs.length))
  const nombres = new Map(c.m.orgs.map((o) => [o.id, o.nombre]))
  return {
    pag, lista: (pag.items as Organizacion[]).map((o) => filaDe(c, o)),
    firmados: c.m.orgs.flatMap((o) => (rel[o.id]?.tratos ?? []).map((t) => ({ clave: o.id + t.tipo, con: o.nombre, ...TRATOS[t.tipo], hasta: fechaAbs(t.hasta) }))),
    ultimos: Object.entries(rel).flatMap(([id, r]) => r.hist.slice(-4).map((h) => ({ ...h, quien: nombres.get(id) ?? '—' }))).sort((a, b) => b.abs - a.abs).slice(0, 7),
  }
})
</script>

<template>
  <div class="mu-cols c2">
    <Panel titulo="Organizaciones" nota="Cuidar la relación abre la puerta a tratos">
      <template #lado><Paginador :pag="v.pag" /></template>
      <div v-for="x in v.lista" :key="x.o.id" class="mu-fila una"><button class="mu-persona mu-t" @click="verOrganizacion(x.o.id)"><Escudo :siglas="x.o.siglas" :color="x.o.color" :tam="32" /><span><b>{{ x.o.nombre }}</b><small>{{ x.sub }}</small></span></button><span :class="['mu-chip', x.tono]">{{ x.e }}</span><span class="mu-num" style="min-width:34px;text-align:right">{{ x.v > 0 ? '+' : '' }}{{ x.v }}</span><button class="btn small" @click="hacer((c) => reunirse(c, x.o.id))">Reunión</button><button class="btn small" :disabled="!x.contacto" :title="x.contacto ? '' : 'Primero tenéis que conoceros: pide una reunión'" @click="verTratos(x.o.id)">Tratos</button></div>
    </Panel>
    <div class="mu-pila">
      <Panel titulo="Tratos en vigor"><div v-for="t in v.firmados" :key="t.clave" class="mu-fila"><div class="mu-t"><b>{{ t.nombre }} con {{ t.con }}</b><small>{{ t.txt }} Hasta el {{ t.hasta }}.</small></div></div><p v-if="!v.firmados.length" class="mu-vacio">Sin tratos firmados. Cada reunión cuesta 600 € y solo cabe una al mes con cada organización.</p></Panel>
      <Panel titulo="Últimos movimientos"><div class="mu-razones"><div v-for="(h, i) in v.ultimos" :key="i"><span>{{ h.quien }}: {{ h.txt.charAt(0).toLowerCase() }}{{ h.txt.slice(1) }}</span><b :class="h.d < 0 ? 'mu-mal' : 'mu-bien'">{{ h.d > 0 ? '+' : '' }}{{ h.d }}</b></div></div><p v-if="!v.ultimos.length" class="mu-vacio">Nadie te conoce todavía.</p></Panel>
    </div>
  </div>
</template>
