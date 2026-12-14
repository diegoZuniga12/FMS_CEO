<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { showEv } from '../../../juego/competiciones/cuadros.js'
import { advance } from '../../../pantallas/nucleo/avanzar.js'
import type { Eliminatoria } from '../../../tipos'
import { useEspera } from '../../../vue/espera'
import { temporada } from '../../../vue/juego'
import TextoRico from '../../comunes/TextoRico.vue'
import type { Pieza } from '../../comunes/texto-rico'
import BotonX2 from '../BotonX2.vue'
import { anotar, cerrarEspectaculo, ritmo } from '../espectaculo'
import { ALTO, anchoCuadro, combates, cuadroFinal, huecoGanador, salida, type Combate } from './cuadro'
import DueloTorneo, { type Duelista } from './DueloTorneo.vue'
import { useFichas } from './fichas'
import FichaCuadro from './FichaCuadro.vue'
import LineasCuadro from './LineasCuadro.vue'
import type { DatosTorneo } from './torneo'

/** Sorteo animado del cuadro de un torneo y, si se quiere, sus combates uno a uno. */
const props = defineProps<{ datos: DatosTorneo; alAcabar: () => void }>()

type Fase = 'reveal' | 'choose' | 'play' | 'done'
type Torneo = Eliminatoria & { order: string[]; presented?: boolean }

const APARECER = 1400
const VENTANA_BAJA = 500
const HUECO_PIE_BAJO = 76
const MARGEN = { alto: 8, ancho: 40 }
const ESCALA = { baja: 1.15, normal: 1.7 }

const { ocho, clave } = props.datos
const ancho = anchoCuadro(ocho)

const { esperar, cortar } = useEspera()
const pantalla = ref<HTMLElement>()
const hueco = ref<HTMLElement>()
const lienzo = ref<HTMLElement>()
const pie = ref<HTMLElement>()
const { fichas, poner, cambiar, en, marcar, desmarcar, asentar, mover, colocarTodas } = useFichas(lienzo, esperar)

const fase = ref<Fase>('reveal')
const linea = ref<Pieza[]>(['Sorteo de cruces…'])
const duelo = ref<Duelista[]>([])
const cabecera = ref<HTMLElement>()
const escala = ref(1)

const torneo = (): Torneo => showEv(temporada(), clave) as Torneo

function pasarA(nueva: Fase): void {
  fase.value = nueva
  anotar({ phase: nueva })
}

// el cuadro se encoge o crece para caber entero en la ventana
function encajar(): void {
  const { innerHeight } = window
  const baja = innerHeight < VENTANA_BAJA
  const arriba = cabecera.value!.getBoundingClientRect().bottom + pantalla.value!.scrollTop + MARGEN.alto
  const porAlto = Math.max(0.3, (innerHeight - arriba - (baja ? HUECO_PIE_BAJO : pie.value!.offsetHeight + 8)) / ALTO)
  escala.value = Math.min((hueco.value!.clientWidth - (baja ? 0 : MARGEN.ancho)) / ancho, porAlto, baja ? ESCALA.baja : ESCALA.normal)
}

async function sortear(): Promise<void> {
  const { order } = torneo()
  for (const [i, id] of order.entries()) {
    const derecha = i >= order.length / 2
    const dura = APARECER * ritmo()
    poner({ id, hueco: salida(i, ocho), clases: derecha ? ['rev', 'r'] : ['rev'] }, dura)
    duelo.value = [{ id }]
    linea.value = [`Sorteo · ${derecha ? 'lado derecho' : 'lado izquierdo'} · ${i + 1}/${order.length}`]
    await esperar(dura * 0.8)
  }
  await esperar(300)
  elegir()
}

function elegir(): void {
  pasarA('choose')
  duelo.value = []
  linea.value = ['Cuadrante listo.']
}

function saltar(): void {
  cortar()
  if (fase.value === 'reveal') {
    colocarTodas(torneo().order.map((id, i) => ({ id, hueco: salida(i, ocho), clases: [] })))
    elegir()
  } else if (fase.value === 'play') verFinal()
}

// el resultado se decide al jugar el día; verlo o simularlo no lo cambia
function jugar(modo: 'sim' | 'ver'): void {
  fichas.value.forEach((f) => asentar(f.n))
  torneo().presented = true
  advance('day')
  if (!torneo().played) {
    cerrarEspectaculo()
  } else if (modo === 'sim') {
    verFinal()
  } else {
    pasarA('play')
    void contar()
  }
}

async function contar(): Promise<void> {
  for (const c of combates(torneo(), ocho)) await combatir(c)
  acabar()
}

async function combatir(c: Combate): Promise<void> {
  const [a, b] = [en(c.a), en(c.b)]
  const { winner, loser, tiebreak } = c.m.result!
  const [gana, pierde] = huecoGanador(c) === c.a ? [a, b] : [b, a]
  linea.value = [c.titulo]
  duelo.value = [{ id: c.m.a }, { id: c.m.b! }]
  ;[a, b].forEach((n) => marcar(n, 'fight'))
  if (window.innerHeight < VENTANA_BAJA) lienzo.value?.querySelector(`[data-hueco="${c.a}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  await esperar(800 * ritmo())
  ;[a, b].forEach((n) => desmarcar(n, 'fight'))
  marcar(gana, 'won')
  marcar(pierde, 'lost')
  duelo.value = duelo.value.map(({ id }) => ({ id, estado: id === winner ? 'gana' : 'pierde' }))
  if (tiebreak) linea.value = [`${c.titulo} · réplica`]
  if (tiebreak) cambiar(gana, () => ({ replica: true }))
  await esperar(1100 * ritmo())
  if (c.a === 'tA') marcar(gana, 'bronze')
  await Promise.all([
    c.gana && mover(winner, huecoGanador(c), c.gana, c.gana === 'c' ? ['champ'] : []),
    c.pierde && mover(loser!, huecoGanador(c) === c.a ? c.b : c.a, c.pierde),
  ])
}

function verFinal(): void {
  colocarTodas(cuadroFinal(torneo(), ocho))
  acabar()
}

function acabar(): void {
  pasarA('done')
  const campeon = torneo().champion!
  duelo.value = [{ id: campeon, estado: 'gana' }]
  linea.value = props.datos.despedida(campeon)
}

onMounted(() => {
  encajar()
  window.addEventListener('resize', encajar)
  if (props.datos.jugado) verFinal()
  else void sortear()
})
onUnmounted(() => window.removeEventListener('resize', encajar))
</script>

<template>
  <div ref="pantalla" :class="['rbs', 'rbs-enter', 'ko', { fms: datos.esFms }]" :style="datos.fondo" role="dialog" :aria-label="datos.nombre">
    <div ref="cabecera" class="rbs-top">
      <img :class="['rb-mark', 'sm', { 'fm-logo': datos.esFms }]" :src="datos.logo" alt="">
      <div class="rbs-que"><div class="rbs-title">{{ datos.titulo }}</div><div class="rbs-sub"><TextoRico :de="[datos.subtitulo]" /></div></div>
      <span class="top-spacer"></span><BotonX2 /><button v-show="fase === 'reveal' || fase === 'play'" class="btn small ghost" @click="saltar">Saltar</button>
    </div>
    <div ref="hueco" class="rbs-wrap" :style="`height:${Math.ceil(ALTO * escala)}px`">
      <div ref="lienzo" class="rbs-stage" :style="`width:${ancho}px;height:${ALTO}px;transform:translateX(-50%) scale(${escala})`"><LineasCuadro :ocho="ocho" /><FichaCuadro v-for="f in fichas" :key="f.n" :de="f" :ocho="ocho" :sede="datos.sede" @asentada="asentar(f.n)" /></div>
    </div>
    <div ref="pie" class="rbs-pie">
      <DueloTorneo :lados="duelo" />
      <div class="rbs-status"><TextoRico :de="linea" /></div>
      <div class="rbs-bottom"><template v-if="fase === 'choose'"><button class="btn" @click="jugar('sim')">Simular todo</button><button class="btn primary" @click="jugar('ver')">Ver la competencia</button></template><button v-else-if="fase === 'done'" class="btn primary" @click="alAcabar">Continuar</button></div>
    </div>
  </div>
</template>
