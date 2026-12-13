<script setup lang="ts">
import { leerTrato, proponerTrato, relacionCia, romperTrato, TRATOS } from '../../mundo/alianzas'
import { dinero, org } from '../../mundo/nucleo'
import type { Ctx, Organizacion, TipoAlianza } from '../../mundo/tipos'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { hacer, useMundo } from '../../vue/mundo'
import Escudo from '../mundo/Escudo.vue'
import { confirmar } from './ventanas'

const props = defineProps<{ id: string }>()
const ANIMO = [[4, 'Lo verían bien', 'bien'], [-4, 'Dudarían', 'oro'], [-Infinity, 'No les convence', 'mal']] as const
function filaDe(c: Ctx, o: Organizacion, t: TipoAlianza, firmado: boolean): { t: TipoAlianza; nombre: string; txt: string; costo: number; firmado: boolean; no?: string; animo: string; tono: string; por: string } {
  const L = leerTrato(c, o, t)
  const [, animo, tono] = ANIMO.find(([n]) => L.saldo >= n)!
  return { t, ...TRATOS[t], firmado, no: L.imposible, animo, tono, por: [...L.razones].sort((a, b) => a.v - b.v)[0]?.txt ?? '' }
}
const v = useMundo((c) => {
  const o = org(c.m, props.id)!, r = relacionCia(c, props.id)
  return { o, v: Math.round(r.v), conf: Math.round(r.conf), tratos: (Object.keys(TRATOS) as TipoAlianza[]).map((t) => filaDe(c, o, t, r.tratos.some((x) => x.tipo === t))) }
})
const romper = (t: TipoAlianza, nombre: string): void => confirmar({ titulo: `¿Romper el trato con ${v.value.o.nombre}?`, antes: `${nombre}. Se lo tomarán mal y tu fama de cumplir se resiente.`, boton: 'Romper trato' }, (c) => romperTrato(c, props.id, t))
</script>

<template>
  <div class="mu-cab"><Escudo :siglas="v.o.siglas" :color="v.o.color" :tam="46" /><div><h3>Tratos con {{ v.o.nombre }}</h3><p>Relación {{ v.v }}, confianza {{ v.conf }}.</p></div></div>
  <div v-for="t in v.tratos" :key="t.t" class="mu-fila"><div class="mu-t"><b>{{ t.nombre }}</b><small>{{ t.txt }}</small></div><span :class="['mu-chip', t.firmado ? 'bien' : t.no ? '' : t.tono]" :title="t.por">{{ t.firmado ? 'Firmado' : (t.no ?? t.animo) }}</span><button v-if="t.firmado" class="btn small danger" @click="romper(t.t, t.nombre)">Romper</button><button v-else class="btn small" :disabled="!!t.no" @click="hacer((c) => proponerTrato(c, id, t.t))">Proponer ({{ dinero(t.costo) }})</button></div>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
