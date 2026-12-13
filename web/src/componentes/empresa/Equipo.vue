<script setup lang="ts">
import { dineroK, dinero } from '../../mundo/nucleo'
import { DEPTOS, PUESTOS } from '../../mundo/parametros'
import { ascender, cambiarModo, capacidad, cargaDe, contratar, costoFormacion, despedir, formar, LISTA_DEPTOS, puedeAscender } from '../../mundo/personal'
import type { Autonomia, Depto, Empleado } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, hacer, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'
import { confirmar } from './ventanas'

const MODOS: Record<Autonomia, string> = { manual: 'Decido yo', recomienda: 'Que propongan', delega: 'Que decidan' }

const v = useMundo((c) => {
  const { cia } = c.m
  const plantilla = paginar('emp_per', cia.personal, filas(49, 372, 3), String(cia.personal.length))
  const orden = [...cia.candidatos].sort((a, b) => a.depto.localeCompare(b.depto) || b.hab - a.hab)
  const candidatos = paginar('emp_can', orden, filas(49, 372, 3), orden.map((x) => x.id).join())
  const puesto = (e: Empleado): string => `${PUESTOS[e.puesto].nombre} de ${DEPTOS[e.depto].nombre}`
  return {
    plantilla, candidatos, nomina: dineroK(cia.personal.reduce((a, e) => a + e.salario, 0)),
    deptos: LISTA_DEPTOS.map((d) => { const n = cia.personal.filter((e) => e.depto === d).length; return { d, ...DEPTOS[d], cap: capacidad(c, d), carga: cargaDe(c, d), n, modo: cia.deptos[d].modo, prioridad: cia.deptos[d].prioridad } }),
    gente: (plantilla.items as Empleado[]).map((e) => ({ e, puesto: puesto(e), no: puedeAscender(e), curso: costoFormacion(e), estado: e.formacion ? 'De curso' : e.carga > 130 ? 'Con sobrecarga' : e.mot < 40 ? 'Sin motivación' : e.mot > 72 ? 'Con ganas' : 'Bien' })),
    bolsa: (candidatos.items as Empleado[]).map((e) => ({ e, puesto: puesto(e) })),
  }
})
const prioridad = (d: Depto, n: number): void => { hacer((c) => { c.m.cia.deptos[d].prioridad = n; return { ok: true, txt: `${DEPTOS[d].nombre}: prioridad ${['baja', 'media', 'alta'][n - 1]}.` } }) }
const echar = (e: Empleado): void => confirmar({ titulo: `¿Despedir a ${e.nombre}?`, antes: `Cobrará su finiquito y el resto de ${DEPTOS[e.depto].nombre} se desanima un poco.`, boton: 'Despedir' }, (c) => despedir(c, e.id))
</script>

<template>
  <Panel titulo="Departamentos" nota="Sin nadie contratado lo llevas tú, y se nota" style="margin-bottom:10px">
    <div class="mu-deptos">
      <div v-for="d in v.deptos" :key="d.d" class="mu-depto" :title="d.txt">
        <b>{{ d.nombre }}<small :class="{ 'mu-mal': d.n && d.carga > 130 }">{{ d.n ? `${d.n} ${d.n === 1 ? 'persona' : 'personas'}, carga ${d.carga} %` : 'Sin nadie' }}</small></b>
        <Medidor :v="d.cap" :tono="d.carga > 130 && d.n ? 'mal' : 'normal'" />
        <select v-if="d.n" :value="d.prioridad" :aria-label="`Prioridad de ${d.nombre}`" @change="prioridad(d.d, Number(($event.target as HTMLSelectElement).value))"><option :value="1">Prioridad baja</option><option :value="2">Prioridad media</option><option :value="3">Prioridad alta</option></select>
        <select :value="d.modo" :aria-label="`Quién decide en ${d.nombre}`" @change="hacer((c) => cambiarModo(c, d.d, ($event.target as HTMLSelectElement).value as Autonomia))"><option v-for="(t, m) in MODOS" :key="m" :value="m">{{ t }}</option></select>
      </div>
    </div>
  </Panel>
  <div class="mu-cols c2i">
    <Panel titulo="Plantilla" :nota="v.plantilla.total ? `${v.nomina} al año en sueldos` : ''">
      <template #lado><Paginador :pag="v.plantilla" /></template>
      <div v-for="{ e, puesto, no, curso, estado } in v.gente" :key="e.id" class="mu-fila una">
        <div class="mu-t"><b>{{ e.nombre }}</b><small>{{ puesto }}. {{ estado }}</small></div><span class="mu-num">{{ e.hab }}<small>{{ dineroK(e.salario) }}/año</small></span>
        <button class="btn small" :disabled="!!e.formacion" :title="`Ocho semanas de curso por ${dinero(curso)}`" @click="hacer((c) => formar(c, e.id))">Curso</button><button class="btn small" :disabled="!!no" :title="no ?? 'Más sueldo y más peso'" @click="hacer((c) => ascender(c, e.id))">Ascender</button><button class="btn small danger" @click="echar(e)">Despedir</button>
      </div>
      <p v-if="!v.gente.length" class="mu-vacio">Aún no trabaja nadie contigo.</p>
    </Panel>
    <Panel titulo="Buscan trabajo" nota="La lista cambia cada mes">
      <template #lado><Paginador :pag="v.candidatos" /></template>
      <div v-for="{ e, puesto } in v.bolsa" :key="e.id" class="mu-fila una">
        <div class="mu-t"><b>{{ e.nombre }}</b><small>{{ puesto }}. {{ e.esp }}, {{ Math.round(e.exp) }} años de oficio</small></div><span class="mu-num">{{ e.hab }}<small>{{ dineroK(e.salario) }}/año</small></span>
        <button class="btn small primary" @click="hacer((c) => contratar(c, e.id))">Contratar</button>
      </div>
    </Panel>
  </div>
</template>
