<script setup lang="ts">
import { misFms } from '../../mundo/ligas'
import { marcaEn, paisesConMarca } from '../../mundo/marketing'
import { dinero, dineroK, fechaAbs, hoy, nombreOrg } from '../../mundo/nucleo'
import { CANALES } from '../../mundo/parametros'
import { BUSCA, buscarMarca, encaje, esperaMarca, pideMarca, situacion, type Situacion } from '../../mundo/patrocinios'
import type { Campana, Ctx, Marca } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, hacer, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'
import { verPais } from './paises'
import { nuevaCampana } from './ventanas'

/** Campañas, lo conocida que es la FMS en cada país y todas las marcas: las tuyas, las que esperan y las de la competencia. */
interface Fila { b: Marca; s: Situacion; encaja: number; pide: number; txt: string; no: string }
const ORDEN: Record<Situacion['que'], number> = { oferta: 0, tuya: 1, libre: 2, rival: 2 }

function contar(c: Ctx, b: Marca, s: Situacion): string {
  if (s.que === 'tuya') return `${s.k.nombre}, ${dinero(s.monto)} por jornada`
  if (s.que === 'oferta') return `Ofrece ${dinero(s.monto)} por jornada. ${c.fms.pretemporada ? 'Falta elegir país' : 'Se coloca en pretemporada'}`
  return s.que === 'rival' ? `Está con ${nombreOrg(c, s.o)}. Busca ${BUSCA[b.busca]}` : `Busca ${BUSCA[b.busca]}`
}
function leer(c: Ctx, b: Marca): Fila {
  const s = situacion(c, b), encaja = encaje(c, b), pide = pideMarca(c, b)
  return { b, s, encaja, pide, txt: contar(c, b, s), no: (c.m.cia.vetos[b.id] ?? 0) > hoy(c) ? 'Ahora no quiere hablar' : encaja < pide ? `Pide un encaje de ${pide}` : esperaMarca(c) ? `Tu equipo podrá buscar otra marca en ${esperaMarca(c)} días` : '' }
}
const v = useMundo((c) => {
  const { cia } = c.m
  const marcas = c.m.marcas.map((b) => leer(c, b)).sort((x, y) => ORDEN[x.s.que] - ORDEN[y.s.que] || Number(!!x.no) - Number(!!y.no) || y.encaja - y.pide - x.encaja + x.pide)
  const tuyas = marcas.filter((x) => x.s.que === 'tuya').length
  const pag = paginar('emp_mar', marcas, filas(47, 200), String(marcas.length))
  const camp = paginar('emp_camp', [...cia.campanas].sort((a, b) => b.ini - a.ini), 4, String(cia.campanas.length))
  const paises = [...new Set([...misFms(c).flatMap((k) => (k.pais ? [k.pais] : [])), ...paisesConMarca(c)])].slice(0, 6)
  return {
    pag, camp, pre: c.fms.pretemporada, marcas: pag.items as Fila[], paises: paises.map((p) => [p, marcaEn(c, p)] as const), nota: esperaMarca(c) ? `Podrás buscar otra en ${esperaMarca(c)} días` : tuyas ? `${tuyas} en tus ligas` : 'Cada país tiene las suyas',
    campanas: (camp.items as Campana[]).map((x) => ({ x, r: x.esperado ? (x.alcance / x.esperado) * 100 : 0, canal: CANALES[x.canal].nombre })),
  }
})
</script>

<template>
  <div class="mu-cols c2i">
    <div class="mu-pila">
      <Panel titulo="Campañas">
        <template #lado><Paginador :pag="v.camp" /><button class="btn small primary" @click="nuevaCampana()">Nueva campaña</button></template>
        <div v-for="{ x, r, canal } in v.campanas" :key="x.id" class="mu-fila una"><div class="mu-t"><b>{{ x.nombre }}</b><small>{{ canal }}, {{ x.cerrada ? x.cerrada.toLowerCase() : `hasta el ${fechaAbs(x.fin)}` }}</small></div><Medidor :v="r" :texto="`${dineroK(x.alcance).replace(' €', '')} de ${dineroK(x.esperado).replace(' €', '')}`" style="flex:0 0 180px" /><span class="mu-num">{{ dineroK(x.ppto) }}</span></div>
        <p v-if="!v.campanas.length" class="mu-vacio">Aún no has hecho ninguna. Promocionar una liga le sube la taquilla y el hype. Dar a conocer la FMS en un país sube allí las visitas y lo que pagan las marcas.</p>
      </Panel>
      <Panel titulo="Lo conocida que es la FMS"><Medidor v-for="[p, n] in v.paises" :key="p" :nombre="p" :v="n" /><p v-if="!v.paises.length" class="mu-vacio">Activa una liga o lanza una campaña para empezar a sonar.</p></Panel>
    </div>
    <Panel titulo="Marcas" :nota="v.nota">
      <template #lado><Paginador :pag="v.pag" /></template>
      <div v-for="{ b, s, encaja, txt, no } in v.marcas" :key="b.id" class="mu-fila una"><span class="mu-marca" :style="`background:${b.bg};color:${b.fg}`">{{ b.nombre.slice(0, 2) }}</span><div class="mu-t"><b>{{ b.nombre }}</b><small :title="txt">{{ txt }}</small></div>
        <button v-if="s.que === 'tuya'" class="btn small" @click="verPais(s.k.enlace!)">Ver país</button><button v-else-if="s.que === 'oferta'" :class="['btn small', { primary: v.pre }]" :disabled="!v.pre" @click="verPais('')">Elegir país</button>
        <template v-else><span class="mu-num">{{ encaja }}<small>encaje</small></span><button class="btn small" :disabled="!!no" :title="no" @click="hacer((c) => buscarMarca(c, b.id))">Buscar</button></template>
      </div>
    </Panel>
  </div>
</template>
