<script setup lang="ts">
import { ref } from 'vue'
import { FORMATOS, IDENTIDADES } from '../../mundo/datos/textos'
import { YO, coma, comp, dinero, dineroK, fecha, nombreDe, nombreOrg } from '../../mundo/nucleo'
import { titulosDe } from '../../mundo/rankings'
import type { Combate, Competencia, Ctx } from '../../mundo/tipos'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { useMundo } from '../../vue/mundo'
import Categoria from './Categoria.vue'
import Escudo from './Escudo.vue'
import Hojas from './Hojas.vue'
import Linea from './Linea.vue'
import Medidor from './Medidor.vue'
import Panel from './Panel.vue'
import Persona from './Persona.vue'

const props = defineProps<{ id: string }>()
const POR_ANIO = 4, POR_BATALLA = 3
const hAnio = ref(0), hBat = ref(0)

function ahora(c: Ctx, k: Competencia): string {
  const { ed } = k
  if (k.cerrada) return `Cerró en ${k.cerrada.a}: ${k.cerrada.por}.`
  if (!ed) return k.enlace ? 'Se juega dentro de tu temporada.' : 'Sin fecha todavía.'
  if (ed.cancelada) return `La edición de ${ed.a} se canceló: ${ed.cancelada}.`
  if (ed.fin) return `Edición de ${ed.a} en ${ed.ciudad}: ganó ${ed.equipo ?? nombreDe(c, ed.camp)}. ${ed.asist.toLocaleString('es-ES')} personas, nota ${coma(ed.nota)}.`
  const prox = fecha(ed.dias[Math.min(ed.i, ed.dias.length - 1)]!)
  return ed.convocada ? `Próxima fecha: ${prox} en ${ed.ciudad}${ed.parts.length ? `, con ${ed.parts.length} participantes` : ''}.` : `Próxima fecha: ${prox} en ${ed.ciudad}. El cartel se anuncia un mes antes.`
}
const marca = (b: Combate): string => [b.historica && 'histórica', b.sorpresa && 'sorpresa', b.polemica && 'polémica', b.replica && 'con réplica'].filter(Boolean).join(', ')
const v = useMundo((c) => {
  const k = comp(c.m, props.id)!
  const bats = [...(k.ed?.bats ?? [])].reverse()
  return {
    k, ahora: ahora(c, k), org: nombreOrg(c, k.org), mia: k.org === YO, formato: `${FORMATOS[k.formato]}, ${k.plazas} plazas`, ident: IDENTIDADES[k.ident],
    anios: [...k.hist].reverse(), nombre: (id?: string) => nombreDe(c, id), titulos: titulosDe(c, k.id).slice(0, 2),
    bats: bats.map((b) => ({ b, gana: nombreDe(c, b.w), pierde: nombreDe(c, b.w === b.a ? b.b : b.a), marca: marca(b), notas: b.w === b.a ? `${b.pa.toFixed(0)}-${b.pb.toFixed(0)}` : `${b.pb.toFixed(0)}-${b.pa.toFixed(0)}` })),
  }
})
</script>

<template>
  <div class="mu-cab"><Escudo :siglas="v.k.siglas" :color="v.k.color" :tam="54" /><div><h3>{{ v.k.nombre }}</h3><p>{{ v.k.pais ?? 'Internacional' }}. {{ v.formato }}. Desde {{ v.k.fundada }}, de <span :class="{ 'mu-oro': v.mia }">{{ v.org }}</span>. {{ v.ident.nombre }}. Bolsa de premios: {{ dinero(v.k.bolsa) }}.</p></div><Categoria :t="v.k.tier" /></div>
  <div class="mu-cols c2">
    <div class="mu-pila">
      <p style="font-size:14.5px;line-height:1.4">{{ v.ahora }}</p>
      <Panel titulo="Ediciones">
        <template #lado><Hojas v-model="hAnio" :total="v.anios.length" :por="POR_ANIO" /></template>
        <table v-if="v.anios.length" class="mu-tabla"><thead><tr><th>Año</th><th class="iz">Campeón</th><th>Público</th><th>Nota</th><th>Saldo</th></tr></thead><tbody><tr v-for="h in v.anios.slice(hAnio * POR_ANIO, (hAnio + 1) * POR_ANIO)" :key="h.a"><td>{{ h.a }}</td><td class="iz corta">{{ h.eq ?? v.nombre(h.camp) }}</td><td>{{ h.asist ? h.asist.toLocaleString('es-ES') : '—' }}</td><td>{{ h.nota ? coma(h.nota) : '—' }}</td><td :class="{ 'mu-mal': h.saldo < 0 }">{{ h.saldo ? dineroK(h.saldo) : '—' }}</td></tr></tbody></table>
        <p v-else class="mu-vacio">Todavía no se ha celebrado ninguna desde que empezaste.</p>
      </Panel>
      <Panel v-if="v.bats.length" titulo="Batallas de la última edición">
        <template #lado><Hojas v-model="hBat" :total="v.bats.length" :por="POR_BATALLA" /></template>
        <div v-for="(x, i) in v.bats.slice(hBat * POR_BATALLA, (hBat + 1) * POR_BATALLA)" :key="i" class="mu-fila una" :title="x.b.por?.length ? `Ganó por ${x.b.por.join(' y ')}` : ''"><span class="mu-num" style="width:84px;font-weight:500;font-size:13.5px;overflow:hidden;text-overflow:ellipsis">{{ x.b.r }}</span><div class="mu-t"><b>{{ x.gana }} gana a {{ x.pierde }}</b><small v-if="x.marca || x.b.por?.length">{{ x.marca ? `${x.marca.charAt(0).toUpperCase()}${x.marca.slice(1)}. ` : '' }}{{ x.b.por?.length ? `Por ${x.b.por.join(' y ')}` : '' }}</small></div><span class="mu-num">{{ x.notas }}</span></div>
      </Panel>
    </div>
    <div class="mu-pila">
      <div><Medidor nombre="Prestigio" :v="v.k.prest" tono="oro" /><Medidor nombre="Popularidad" :v="v.k.pop" /><Medidor nombre="Credibilidad" :v="v.k.cred" /><Medidor nombre="Producción" :v="v.k.prod" /><Medidor nombre="Nivel del cartel" :v="v.k.nivel" /></div>
      <Panel v-if="v.k.causas.length" titulo="Por qué está ahí"><div class="mu-razones"><div v-for="x in v.k.causas.slice(0, 2)" :key="x"><span>{{ x }}</span></div></div></Panel>
      <Linea :valores="v.k.hist.map((h) => h.prest)" nombre="Prestigio con los años" />
      <Panel v-if="v.titulos.length" titulo="Quién la ha ganado más"><div v-for="t in v.titulos" :key="t.id" class="mu-fila una"><div class="mu-t"><Persona :id="t.id" :dato="t.anios.slice(-6).join(', ')" /></div><span class="mu-num mu-oro">{{ t.n }}</span></div></Panel>
    </div>
  </div>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
