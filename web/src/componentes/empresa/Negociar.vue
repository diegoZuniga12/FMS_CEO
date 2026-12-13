<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { leerOferta, ofertaBase, ofrecer, rescateDe, valorJusto, type Oferta } from '../../mundo/contratos'
import { METAS, PERSONALIDADES } from '../../mundo/datos/textos'
import { contexto } from '../../mundo/conexion'
import { dinero, edad, nombreOrg } from '../../mundo/nucleo'
import { CONTRATOS } from '../../mundo/parametros'
import type { TipoContrato } from '../../mundo/tipos'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { hacer, useMundo } from '../../vue/mundo'
import Medidor from '../mundo/Medidor.vue'
import Persona from '../mundo/Persona.vue'

/** Preparas la oferta y ves cómo la va a leer antes de hacerla. */
const props = defineProps<{ id: string }>()
const TIPOS = Object.keys(CONTRATOS) as TipoContrato[]
const oferta = reactive<Oferta>(ofertaBase(contexto(), props.id, 'desarrollo'))
const respuesta = ref('')
const cambiarTipo = (t: TipoContrato): void => { Object.assign(oferta, ofertaBase(contexto(), props.id, t)); respuesta.value = '' }

const v = useMundo((c) => {
  const f = c.persona(props.id)!, k = c.m.carreras[props.id]!
  return { f, k, dato: `${edad(k, c.anio)} años, nivel ${f.nivel}, fama ${Math.round(f.fama)}`, per: PERSONALIDADES[k.per], meta: METAS[k.meta], agencia: k.rep_org ? { nombre: nombreOrg(c, k.rep_org.org), pago: dinero(rescateDe(f)) } : null }
})
const lectura = computed(() => { const c = contexto(); return { ...leerOferta(c, v.value.f, v.value.k, oferta), justo: valorJusto(v.value.f, v.value.k, oferta.tipo, c.anio) } })
const animo = computed(() => { const { saldo } = lectura.value; return saldo >= 6 ? 'Casi seguro que firma' : saldo >= -3 ? 'Puede firmar o pedir algo más' : saldo >= -20 ? 'Pedirá más' : 'Dirá que no, y no querrá volver a hablar en meses' })

function enviar(): void {
  const r = hacer((c) => ofrecer(c, props.id, { ...oferta }))
  if (r.r === 'acepta') { closeModal(); return }
  respuesta.value = r.txt
  if (r.r === 'contra' && r.contra) Object.assign(oferta, r.contra)
}
</script>

<template>
  <div class="mu-cab"><div><h3>Negociar un contrato</h3><p>Carácter: {{ v.per.toLowerCase() }}. Lo que busca: {{ v.meta.toLowerCase() }}.</p></div><Persona :id="id" :tam="42" :dato="v.dato" /></div>
  <p v-if="lectura.imposible" class="banner">{{ lectura.imposible }}</p>
  <div v-else class="mu-cols c2i">
    <div class="mu-form">
      <label class="ancho">Tipo de contrato<select :value="oferta.tipo" @change="cambiarTipo(($event.target as HTMLSelectElement).value as TipoContrato)"><option v-for="t in TIPOS" :key="t" :value="t">{{ CONTRATOS[t].nombre }}</option></select><span>{{ CONTRATOS[oferta.tipo].txt }}</span></label>
      <label>Al mes (lo justo: {{ dinero(lectura.justo) }})<input v-model.number="oferta.mensual" type="number" min="0" step="10"></label>
      <label>Duración en meses<input v-model.number="oferta.meses" type="number" min="1" max="60"></label>
      <label><span class="fila"><span>Tu comisión</span><output>{{ Math.round(oferta.parte * 100) }} %</output></span><input v-model.number="oferta.parte" type="range" min="0" max="0.5" step="0.01"></label>
      <label>Apariciones al año<input v-model.number="oferta.apariciones" type="number" min="0" max="12"></label>
      <label style="display:flex;gap:7px;align-items:center"><input v-model="oferta.formacion" type="checkbox"> Incluye formación</label>
      <label style="display:flex;gap:7px;align-items:center"><input v-model="oferta.promo" type="checkbox"> Incluye promoción</label>
    </div>
    <div>
      <Medidor nombre="Su opinión" :v="50 + lectura.saldo * 1.6" :texto="animo" :tono="lectura.saldo >= 0 ? 'bien' : 'mal'" style="flex-wrap:wrap;margin-bottom:6px" />
      <div class="mu-razones"><div v-for="r in lectura.razones" :key="r.txt"><span>{{ r.txt }}</span><b :class="r.v < 0 ? 'mu-mal' : 'mu-bien'">{{ r.v > 0 ? '+' : '' }}{{ Math.round(r.v) }}</b></div></div>
      <p v-if="v.agencia" class="mu-vacio">Le representa {{ v.agencia.nombre }}. Firmar supone pagarles {{ v.agencia.pago }} y que se lo tomen mal.</p>
    </div>
  </div>
  <p v-if="respuesta" class="banner" style="margin-top:12px" role="status">{{ respuesta }}</p>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button><button v-if="!lectura.imposible" class="btn primary" @click="enviar">Hacer la oferta</button></div>
</template>
