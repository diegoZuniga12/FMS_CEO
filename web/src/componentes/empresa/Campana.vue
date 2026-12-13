<script setup lang="ts">
import { computed, reactive } from 'vue'
import { contexto } from '../../mundo/conexion'
import { ciudad, PAISES_MUNDO } from '../../mundo/datos/ciudades'
import { misFms } from '../../mundo/ligas'
import { alcanceEsperado, lanzarCampana, type PlanCampana } from '../../mundo/marketing'
import { comp } from '../../mundo/nucleo'
import { CANALES } from '../../mundo/parametros'
import { SEGMENTOS } from '../../mundo/publico'
import type { Canal, Persona, Segmento } from '../../mundo/tipos'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { hacer } from '../../vue/mundo'

/** Una campaña: para qué, dónde, con qué canal y a quién. `evento` llega puesto si se abre desde una competencia. */
const props = withDefaults(defineProps<{ evento?: string }>(), { evento: '' })
const c = contexto()
const eventos = misFms(c)
const talento = c.m.cia.contratos.map((x) => c.persona(x.f)).filter((f): f is Persona => !!f)
const suyo = comp(c.m, props.evento)
const d = reactive<PlanCampana>({ canal: 'redes', objetivo: props.evento ? 'evento' : 'marca', ref: props.evento || undefined, pais: suyo ? (suyo.pais ?? ciudad(suyo.ciudad).pais) : 'España', seg: 'jovenes', ppto: 3000, semanas: 6 })
const previsto = computed(() => (d.ppto > 0 ? Math.round(alcanceEsperado(c, d)) : 0))
const cambiar = (): void => { d.ref = d.objetivo === 'evento' ? eventos[0]?.id : d.objetivo === 'talento' ? talento[0]?.id : undefined }
const lanzar = (): void => { if (hacer((x) => lanzarCampana(x, { ...d })).ok) closeModal() }
</script>

<template>
  <div class="mu-cab"><div><h3>Nueva campaña</h3><p>Con cada euro de más se llega a menos gente nueva. El resultado puede salir mejor o peor de lo previsto.</p></div></div>
  <div class="mu-form">
    <label>Para qué<select v-model="d.objetivo" @change="cambiar"><option value="marca">Dar a conocer la FMS</option><option value="evento" :disabled="!eventos.length">Promocionar una de tus FMS</option><option value="talento" :disabled="!talento.length">Lanzar a alguien que representas</option></select></label>
    <label v-if="d.objetivo === 'evento'">Liga<select v-model="d.ref"><option v-for="k in eventos" :key="k.id" :value="k.id">{{ k.nombre }}</option></select></label>
    <label v-else-if="d.objetivo === 'talento'">Quién<select v-model="d.ref"><option v-for="f in talento" :key="f.id" :value="f.id">{{ f.name }}</option></select></label>
    <label>País<select v-model="d.pais"><option v-for="p in PAISES_MUNDO" :key="p">{{ p }}</option></select></label>
    <label>Canal<select v-model="d.canal"><option v-for="(x, q) in CANALES" :key="q" :value="q as Canal">{{ x.nombre }}</option></select></label>
    <label>Público<select v-model="d.seg"><option v-for="(x, q) in SEGMENTOS" :key="q" :value="q as Segmento">{{ x.nombre }}</option></select></label>
    <label>Presupuesto<input v-model.number="d.ppto" type="number" min="300" step="500"></label>
    <label>Semanas<input v-model.number="d.semanas" type="number" min="1" max="20"></label>
  </div>
  <div class="modal-actions" style="align-items:center"><span class="mu-pie">Llegaría a unas <b style="color:var(--white)">{{ previsto.toLocaleString('es-ES') }}</b> personas</span><button class="btn" @click="closeModal()">Cancelar</button><button class="btn primary" @click="lanzar">Lanzar</button></div>
</template>
