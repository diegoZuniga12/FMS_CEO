<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue'
import { closeModal, render } from '../../pantallas/nucleo/interfaz.js'
import { estado, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import Jornadas from './Jornadas.vue'
import MapaSedes from './MapaSedes.vue'
import { sedesDe } from './sedes'

const props = defineProps<{ clave: string }>()

const AUMENTOS = [1, 2, 3]

const senalada = ref('')
const hueco = ref<HTMLElement>()
const v = useJuego(() => ({ ...sedesDe(props.clave), aumento: (estado().ui.venZ || 2) as number }))

/** Centra el mapa en la sede de la jornada o, si no tiene, en el medio. */
async function centrar(): Promise<void> {
  await nextTick()
  const el = hueco.value
  if (!el) return
  const { zona, mapa } = v.value
  const [x, y] = zona ? [zona.x / mapa.w, zona.y / mapa.h] : [0.5, 0.5]
  el.scrollLeft = x * el.scrollWidth - el.clientWidth / 2
  el.scrollTop = y * el.scrollHeight - el.clientHeight / 2
}

async function aumentar(veces: number): Promise<void> {
  estado().ui.venZ = veces
  render()
  await new Promise(requestAnimationFrame)
  await centrar()
}

onMounted(centrar)
</script>

<template>
  <div class="ven-zoomed">
    <div class="ven-zhead">
      <b><Texto t="📍" /> J{{ v.jornada + 1 }}: <span>{{ v.ciudad ? `FMS ${v.ciudad}` : 'sin sede' }}</span></b><span class="ven-hov">{{ senalada }}</span><span class="top-spacer"></span>
      <button v-for="n in AUMENTOS" :key="n" :class="['btn small', { primary: n === v.aumento }]" @click="aumentar(n)">{{ n }}×</button><button class="btn small" aria-label="Cerrar" @click="closeModal()">✕</button>
    </div>
    <Jornadas class="ven-zchips" :clave="clave" />
    <div ref="hueco" class="ven-zscroll"><div :class="['ven-zinner', { fit: v.aumento === 1 }]" :style="`width:${v.aumento * 100}%`"><MapaSedes v-model="senalada" :clave="clave" /></div></div>
  </div>
</template>
