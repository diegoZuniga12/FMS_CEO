<script setup lang="ts">
import { computed, ref } from 'vue'
import { venPick, venRandom } from '../../pantallas/sedes.js'
import { useJuego } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import { Texto } from '../comunes/Texto'
import Jornadas from './Jornadas.vue'
import MapaAmpliado from './MapaAmpliado.vue'
import MapaSedes from './MapaSedes.vue'
import { nombreZona, sedesDe } from './sedes'

const props = defineProps<{ clave: string }>()

const senalada = ref('')
const v = useJuego(() => sedesDe(props.clave))

const opciones = computed(() => [...v.value.mapa.r].sort((a, b) => a.c.localeCompare(b.c, 'es')).map((z) => {
  const usada = v.value.usadaEn.get(z.id)
  return { id: z.id, nombre: nombreZona(z, usada), ocupada: usada != null && usada !== v.value.jornada }
}))

function elegir(e: Event): void {
  const { value } = e.target as HTMLSelectElement
  if (value) venPick(props.clave, value)
}

const ampliar = (): void => abrirVentana(MapaAmpliado, { clave: props.clave }, { clase: 'venfull' })
</script>

<template>
  <div class="spk-box ven-box">
    <div class="spk-head">
      <h3><Texto t="📍 Sedes de las jornadas" /> <small class="step-note">{{ v.elegidas }}/{{ v.total }}</small></h3><span class="top-spacer"></span>
      <button class="btn small" @click="venRandom(clave, false)"><Texto t="🎲 Aleatorio" /></button><button class="btn small" @click="venRandom(clave, true)"><Texto t="🎲 Aleatorio todas" /></button>
    </div>
    <Jornadas :clave="clave" />
    <div class="ven-wrap">
      <MapaSedes v-model="senalada" :clave="clave" />
      <div class="ven-info">
        <div class="ven-cur">Jornada {{ v.jornada + 1 }}: <b>{{ v.ciudad ? `FMS ${v.ciudad}` : 'sin sede' }}</b></div>
        <select class="ven-sel" :aria-label="`Ciudad de la jornada ${v.jornada + 1}`" :value="v.zona?.id ?? ''" @change="elegir"><option value="">Elegir ciudad para la J{{ v.jornada + 1 }}…</option><option v-for="o in opciones" :key="o.id" :value="o.id" :disabled="o.ocupada">{{ o.nombre }}</option></select>
        <button class="btn small ven-zoom" @click="ampliar"><Texto t="🔍 Ampliar mapa" /></button>
        <div class="ven-hov">{{ senalada }}</div>
        <small class="step-note">Toca una zona del mapa (o elígela en la lista) para que sea la sede de la J{{ v.jornada + 1 }}. Cada zona solo puede ser sede una vez por temporada (en rojo las ya elegidas). Si no eliges, se sortea al jugarse.{{ v.mapa.rot ? ' El mapa está girado: el norte queda a la izquierda.' : '' }}</small>
      </div>
    </div>
  </div>
</template>
