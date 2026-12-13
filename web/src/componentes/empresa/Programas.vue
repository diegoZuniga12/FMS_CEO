<script setup lang="ts">
import { ref } from 'vue'
import { NOMBRE_ATRIBUTO } from '../../mundo/datos/textos'
import { CALIDADES, costoPrograma, expectativa, iniciarPrograma } from '../../mundo/desarrollo'
import { dinero, fechaAbs } from '../../mundo/nucleo'
import { PROGRAMAS } from '../../mundo/parametros'
import type { Atributo, TipoPrograma } from '../../mundo/tipos'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { hacer, useMundo } from '../../vue/mundo'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'

/** Formar a alguien que representas: qué le falta, qué cuesta y qué puede ganar. */
const props = defineProps<{ id: string }>()
const calidad = ref<1 | 2 | 3>(2)
const TIPOS = Object.keys(PROGRAMAS) as TipoPrograma[]
const EXTRA = { musica: 'Carrera musical', fama: 'Fama', rep: 'Reputación', conf: 'Confianza' } as const

const decimal = (n: number): string => String(n).replace('.', ',')
const v = useMundo((c) => ({
  nombre: c.persona(props.id)?.name ?? '', atributos: (Object.entries(c.m.carreras[props.id]!.at) as [Atributo, number][]).sort((a, b) => a[1] - b[1]),
  enMarcha: c.m.cia.programas.filter((p) => p.f === props.id).map((p) => ({ tipo: p.tipo, txt: `${PROGRAMAS[p.tipo].nombre}, hasta el ${fechaAbs(p.fin)}`, v: p.avance * 100 })),
  lista: TIPOS.map((t) => ({ t, ...PROGRAMAS[t], e: expectativa(c, props.id, t, calidad.value), costo: costoPrograma(t, calidad.value), que: [...Object.keys(PROGRAMAS[t].sube).map((x) => NOMBRE_ATRIBUTO[x as Atributo]), ...(PROGRAMAS[t].extra ? [EXTRA[PROGRAMAS[t].extra!]] : [])].join(', ') })),
}))
</script>

<template>
  <div class="mu-cab"><div><h3>Formación de {{ v.nombre }}</h3><p>{{ v.lista[0]!.e.nota }} Puede llevar dos programas a la vez.</p></div>
    <div class="mu-chips"><button v-for="(q, n) in CALIDADES" :key="n" :class="['seg', { on: calidad === Number(n) }]" @click="calidad = Number(n) as 1 | 2 | 3">{{ q.nombre }}</button></div></div>
  <div class="mu-cols c2 mu-densa">
    <div>
      <div v-for="p in v.lista" :key="p.t" class="mu-fila una"><div class="mu-t"><b>{{ p.nombre }}</b><small>{{ p.que }}. {{ p.semanas }} semanas</small></div><span class="mu-num">{{ p.e.max ? `+${decimal(p.e.min)} a +${decimal(p.e.max)}` : 'Sin nivel' }}<small>{{ dinero(p.costo) }}</small></span><button class="btn small" :disabled="v.enMarcha.some((x) => x.tipo === p.t)" @click="hacer((c) => iniciarPrograma(c, id, p.t, calidad))">Empezar</button></div>
    </div>
    <div class="mu-pila">
      <Panel titulo="Cómo está ahora"><Medidor v-for="[a, n] in v.atributos" :key="a" :nombre="NOMBRE_ATRIBUTO[a]" :v="n" /></Panel>
      <Panel v-if="v.enMarcha.length" titulo="En marcha"><div v-for="p in v.enMarcha" :key="p.tipo" class="mu-fila"><div class="mu-t"><b>{{ p.txt }}</b></div></div></Panel>
    </div>
  </div>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
