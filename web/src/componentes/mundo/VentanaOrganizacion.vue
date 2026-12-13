<script setup lang="ts">
import { ref } from 'vue'
import { ESTADOS, estadoRelacion, reunirse } from '../../mundo/alianzas'
import { ESTRATEGIAS, TIPOS_ORG } from '../../mundo/datos/textos'
import { dineroK, nombreOrg, org } from '../../mundo/nucleo'
import { compsDe } from '../../mundo/organizaciones'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { hacer, useMundo } from '../../vue/mundo'
import Categoria from './Categoria.vue'
import Escudo from './Escudo.vue'
import Hojas from './Hojas.vue'
import Linea from './Linea.vue'
import Medidor from './Medidor.vue'
import Panel from './Panel.vue'
import Persona from './Persona.vue'
import { verCompetencia } from './ventanas'

const props = defineProps<{ id: string }>()
const POR = 4
const hoja = ref(0)
const v = useMundo((c) => {
  const o = org(c.m, props.id)!, otras = Object.entries(o.rel).filter(([id]) => org(c.m, id)?.activa).sort((a, b) => b[1] - a[1])
  return {
    o, comps: [...compsDe(c, o.id)].sort((a, b) => b.prest - a.prest), caja: dineroK(o.caja), estado: ESTADOS[estadoRelacion(c, o.id)], rel: Math.round(c.m.cia.rel[o.id]?.v ?? 0),
    talento: [...o.talento].filter((id) => c.persona(id)).sort((a, b) => c.persona(b)!.nivel - c.persona(a)!.nivel).slice(0, 3),
    amiga: otras[0] && otras[0][1] > 15 ? nombreOrg(c, otras[0][0]) : null, rival: otras.length && otras.at(-1)![1] < -15 ? nombreOrg(c, otras.at(-1)![0]) : null, balances: o.balances.map(([, n]) => n),
  }
})
</script>

<template>
  <div class="mu-cab"><Escudo :siglas="v.o.siglas" :color="v.o.color" :tam="54" /><div><h3>{{ v.o.nombre }}</h3><p>{{ TIPOS_ORG[v.o.tipo] }} de {{ v.o.pais }}, desde {{ v.o.fundada }}. <template v-if="v.o.cerrada">Cerró en {{ v.o.cerrada.a }}: {{ v.o.cerrada.por }}.</template><template v-else>Ahora busca: {{ v.o.objetivo.charAt(0).toLowerCase() }}{{ v.o.objetivo.slice(1) }}.</template></p></div></div>
  <div class="mu-cols c2i">
    <div class="mu-pila">
      <div><Medidor nombre="Prestigio" :v="v.o.prest" tono="oro" /><Medidor nombre="Popularidad" :v="v.o.pop" /><Medidor nombre="Seriedad" :v="v.o.fiab" /><Medidor nombre="Gestión" :v="v.o.staff.ges" /><Medidor nombre="Marketing" :v="v.o.staff.mkt" /><Medidor nombre="Parte deportiva" :v="v.o.staff.dep" /></div>
      <div class="mu-razones"><div><span>Estrategia</span><b>{{ ESTRATEGIAS[v.o.estr] }}</b></div><div><span>Caja</span><b :class="{ 'mu-mal': v.o.caja < 0 }">{{ v.caja }}</b></div><div><span>Punto fuerte</span><b>{{ v.o.fuerte }}</b></div><div><span>Punto débil</span><b>{{ v.o.debil }}</b></div><div><span>Contigo</span><b>{{ v.estado }} ({{ v.rel }})</b></div><div v-if="v.amiga"><span>Se lleva bien con</span><b>{{ v.amiga }}</b></div><div v-if="v.rival"><span>Choca con</span><b>{{ v.rival }}</b></div></div>
      <Linea :valores="v.balances" nombre="Caja al cerrar cada año" :alto="44" :formato="dineroK" />
    </div>
    <div class="mu-pila">
      <Panel titulo="Competencias" :nota="v.comps.length > POR ? String(v.comps.length) : ''"><template #lado><Hojas v-model="hoja" :total="v.comps.length" :por="POR" /></template><button v-for="k in v.comps.slice(hoja * POR, (hoja + 1) * POR)" :key="k.id" class="mu-fila una" @click="verCompetencia(k.id)"><Categoria :t="k.tier" /><span class="mu-t"><b>{{ k.nombre }}</b></span><span class="mu-num">{{ Math.round(k.prest) }}</span></button><p v-if="!v.comps.length" class="mu-vacio">No organiza ninguna.</p></Panel>
      <Panel titulo="Representa a" :nota="v.o.talento.length ? String(v.o.talento.length) : ''"><div v-for="id in v.talento" :key="id" class="mu-fila una"><div class="mu-t"><Persona :id="id" /></div></div><p v-if="!v.talento.length" class="mu-vacio">A nadie ahora mismo.</p></Panel>
      <Panel v-if="v.o.hitos.length" titulo="Su historia"><div v-for="(h, i) in v.o.hitos.slice(-3).reverse()" :key="i" class="mu-nota" style="padding:4px 0"><time>{{ h.a }}</time><span>{{ h.txt }}</span></div></Panel>
    </div>
  </div>
  <div class="modal-actions"><button v-if="v.o.activa" class="btn" @click="hacer((c) => reunirse(c, id))">Pedir una reunión</button><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
