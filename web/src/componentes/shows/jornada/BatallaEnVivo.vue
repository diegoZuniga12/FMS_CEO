<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fname } from '../../../juego/nucleo/estado.js'
import { fmsLabel, fpt } from '../../../juego/simulacion/batallas-fms.js'
import { useEspera } from '../../../vue/espera'
import TextoRico from '../../comunes/TextoRico.vue'
import { Texto } from '../../comunes/Texto'
import { negrita } from '../../comunes/texto-rico'
import { ritmo } from '../espectaculo'
import { JUECES, marcadorDe, type Combate } from './datos'
import EsquinaBatalla from './EsquinaBatalla.vue'
import Escenario from './Escenario.vue'
import TablaJueces from './TablaJueces.vue'

/** Una batalla contada ronda a ronda: notas, PTB, votos y ganador. */
const props = defineProps<{ clave: string; n: number; combates: Combate[] }>()
const emit = defineEmits<{ sigue: [] }>()
const saltable = defineModel<boolean>('saltable', { required: true })

const SALTANDO = 0.0001
const RONDAS_CORTO = 4

const { m } = props.combates[props.n]!
const { rondas, totales } = marcadorDe(m)
const detalle = m.d!
const { winner } = m.result!
const largo = rondas.length > RONDAS_CORTO

const { esperar } = useEspera()
const saltando = ref(false)
const ronda = ref(-1)
/** La ronda que se está puntuando, marcada en la tabla. */
const marcada = ref<number | null>(null)
const notas = ref(0)
const ptb = ref<[number, number]>([0, 0])
const suma = ref<[string, string]>(['', ''])
const conSuma = ref(false)
const conTotales = ref(false)
const votos = ref(0)
const veredicto = ref<'' | 'replica' | 'final'>('')
const lista = ref(false)

const k = (): number => (saltando.value ? SALTANDO : ritmo())
const dura = ref(0)

const titulo = computed(() => (m.po ? '⚔️ Vida o muerte' : m.ex ? 'Exhibición' : `Batalla ${props.n + 1}/${props.combates.length}`))
const camino = props.combates.map(({ m: otra }, i) => ({
  texto: i < props.n ? fname(otra.result!.winner) : i + 1,
  clase: i < props.n ? 'done' : i === props.n ? 'now' : '',
}))
const boton = props.n + 1 < props.combates.length ? 'Siguiente batalla' : 'Ver resultados y visitas'
const fin = (id: string): 'won' | 'lost' | null => (veredicto.value !== 'final' ? null : winner === id ? 'won' : 'lost')

async function puntuar(r: number): Promise<void> {
  const { ptb: [a, b] } = rondas[r]!
  ronda.value = r
  marcada.value = r
  notas.value = 0
  await esperar(1100 * k())
  for (const j of JUECES) {
    notas.value = j + 1
    await esperar(280 * k())
  }
  // lo que suma la ronda sale en verde junto al marcador, y luego sube el total
  suma.value = [`+${fpt(a)}`, `+${fpt(b)}`]
  conSuma.value = true
  await esperar((largo ? 1500 : 900) * k())
  dura.value = 1000 * k()
  ptb.value = [ptb.value[0] + a, ptb.value[1] + b]
  await esperar(900 * k())
  conSuma.value = false
  marcada.value = null
  await esperar(1600 * k())
}

async function votar(): Promise<void> {
  for (const j of JUECES) {
    votos.value = j + 1
    await esperar(600 * k())
  }
  if (detalle.h) {
    veredicto.value = 'replica'
    await esperar(2000 * k())
  }
  veredicto.value = 'final'
  await esperar(900 * k())
}

onMounted(async () => {
  saltable.value = true
  await esperar(1300 * k())
  for (const r of rondas.keys()) await puntuar(r)
  conTotales.value = true
  await esperar(1000 * k())
  // al saltar la batalla se llega hasta aquí de golpe; los votos se ven siempre
  if (saltando.value) {
    saltando.value = false
    await esperar(700)
  }
  saltable.value = false
  await votar()
  lista.value = true
})

function saltar(): void {
  saltando.value = true
  saltable.value = false
}
defineExpose({ saltar })

const enfocar = ({ el }: { el: unknown }): void => (el as HTMLElement).focus()
</script>

<template>
  <Escenario>
    <div class="fm-rail"><span v-for="(c, i) in camino" :key="i" :class="['fm-pip', c.clase]">{{ c.texto }}</span></div>
    <div class="fm-battle">
      <EsquinaBatalla :id="m.a" lado="A" :ptb="ptb[0]" :ms="dura" :suma="suma[0]" :con-suma="conSuma" :fin="fin(m.a)" />
      <div class="fm-mid"><div class="fm-bn"><Texto :t="titulo" /></div><div v-if="ronda < 0" class="fm-round">&nbsp;</div><div v-else :key="`ronda-${ronda}`" class="fm-round flash">{{ rondas[ronda]!.nombre }}</div><div class="fm-vs">VS</div></div>
      <EsquinaBatalla :id="m.b!" lado="B" :ptb="ptb[1]" :ms="dura" :suma="suma[1]" :con-suma="conSuma" :fin="fin(m.b!)" :extraplayer="m.ep" />
    </div>
    <TablaJueces :clave="clave" :batalla="m" :rondas="rondas" :totales="conTotales ? totales : []" :ronda="ronda" :marcada="marcada" :notas="notas" :votos="votos" />
    <div class="fm-verdict">
      <span v-if="veredicto === 'replica'" class="fm-rep">¡Réplica!</span>
      <template v-else-if="veredicto === 'final'"><template v-if="detalle.h"><span class="fm-rep sm">Réplica</span><TextoRico :de="[' A mano alzada: gana ', negrita(fname(winner)), ` ${detalle.h[0]}-${detalle.h[1]}`]" /></template><TextoRico v-else :de="['Gana ', negrita(fname(winner)), ` ${fmsLabel(m)}`]" /></template>
    </div>
    <template #botones><button v-if="lista" id="fmNext" class="btn primary" @vue:mounted="enfocar" @click="$emit('sigue')">{{ boton }} ›</button></template>
  </Escenario>
</template>
