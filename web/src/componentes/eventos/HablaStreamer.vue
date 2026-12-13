<script setup lang="ts">
import { ref } from 'vue'
import { ldef } from '../../juego/datos/constantes.js'
import { streamerPhoto, STREAMERS } from '../../juego/datos/streamers.js'
import { fname } from '../../juego/nucleo/estado.js'
import { fmtDay, money } from '../../juego/nucleo/fechas.js'
import { closeModal, render } from '../../pantallas/nucleo/interfaz.js'
import type { OpinionStreamer } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import ParrafoRico from '../comunes/ParrafoRico.vue'
import { Texto } from '../comunes/Texto'
import { negrita, nota, type Parrafo } from '../comunes/texto-rico'
import TablaAntesDespues from './TablaAntesDespues.vue'

/** Un streamer habla bien o mal de una jornada y cambian las visitas o el hype. */
const props = defineProps<{ de: OpinionStreamer }>()

const miles = (n: number): string => n.toLocaleString('es-ES')
const cambioHype = ([id, antes, despues]: [string, number, number]) => ({
  nombre: fname(id) as string, antes: String(Math.round(antes)), despues: String(Math.round(despues)), cambio: Math.round(Math.abs(despues - antes)).toString(),
})

function explicar({ good, key, j, loss, shield }: OpinionStreamer): Parrafo {
  const jornada = `la J${j + 1} de ${ldef(key)!.name}`
  if (good) return nota(`Le gustó ${jornada}. Sus seguidores van a verla: `, negrita('+10% de visitas'), ' en todas las batallas y ', negrita('+10% de hype'), ' a tus competidores de esta liga.')
  const maximo = shield ? 0.05 : 0.1
  const perdida = loss ?? maximo
  const alivio = perdida < maximo ? ' (tu DJ amortigua el golpe)' : shield ? ' (Twitch amortigua el golpe)' : ''
  return nota(`No le gustó ${jornada}. La conversación se vuelve en contra: `, negrita(`−${Math.round(perdida * 100)}% de hype`), ` a tus competidores de esta liga${alivio}.`)
}

const v = useJuego(() => {
  const { who, good, day, rows, hrows, extra } = props.de
  const streamer = (STREAMERS as Record<string, { name: string }>)[who]!
  const visitas = good ? (rows as [string, string, number, number][]) : []
  return {
    nombre: streamer.name,
    foto: streamerPhoto(streamer) as string | null,
    antetitulo: `📺 En directo · ${fmtDay(temporada().year, day)}`,
    explicacion: explicar(props.de),
    visitas: visitas.map(([a, b, antes, despues]) => ({ nombre: fname(a) as string, rival: fname(b) as string, antes: miles(antes), despues: miles(despues), cambio: miles(despues - antes) })),
    total: miles(visitas.reduce((n, [, , antes, despues]) => n + despues - antes, 0)),
    dinero: money(extra ?? 0),
    hype: ((good ? hrows : rows) as [string, number, number][] | undefined)?.map(cambioHype),
  }
})

const verHype = ref(false)

function seguir(): void {
  closeModal()
  render()
}
</script>

<template>
  <div class="st-top">
    <img v-if="v.foto" :class="['st-photo', de.good ? 'good' : 'bad']" :src="v.foto" :alt="v.nombre"><div v-else :class="['st-photo', 'st-init', de.good ? 'good' : 'bad']">{{ v.nombre[0] }}</div>
    <div>
      <div class="st-kicker"><Texto :t="v.antetitulo" /></div>
      <h3 style="margin:2px 0 4px">{{ v.nombre }} ha hablado {{ de.good ? 'bien' : 'mal' }} de tu jornada</h3>
      <ParrafoRico :de="v.explicacion" />
    </div>
  </div>
  <template v-if="de.good">
    <TablaAntesDespues :columnas="['Batalla', 'Antes', 'Después']" :filas="v.visitas" sube />
    <div class="st-total">Total extra: <b class="pos-v">+{{ v.total }} visitas</b> · <b class="pos-v">+{{ v.dinero }}</b></div>
    <template v-if="v.hype">
      <button :class="['st-more', { open: verHype }]" aria-controls="stHype" :aria-expanded="verHype" @click="verHype = !verHype"><i>▼</i><span>{{ verHype ? 'Ocultar' : 'Ver' }} aumento de hype</span></button>
      <div id="stHype" :hidden="!verHype"><TablaAntesDespues :columnas="['Freestyler', 'Hype antes', 'Después']" :filas="v.hype" sube /></div>
    </template>
  </template>
  <TablaAntesDespues v-else :columnas="['Freestyler', 'Hype antes', 'Después']" :filas="v.hype ?? []" />
  <div class="modal-actions"><button class="btn primary" @click="seguir">Seguir</button></div>
</template>
