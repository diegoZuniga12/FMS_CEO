<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { closeModal, render } from '../../pantallas/nucleo/interfaz.js'
import type { OpinionComunidad } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'

/** Tras una exhibición, la comunidad dice si quiere ver a los invitados en la FMS. */
const props = defineProps<{ de: OpinionComunidad }>()

const FAMA_DESCONOCIDO = 6

function veredicto(i: number, liga: string, proximo: number): string {
  const traspaso = !!props.de.lk?.[i]
  if (props.de.good[i]) return traspaso ? `La comunidad quiere que se traspase a ${liga}` : `La comunidad lo quiere en la FMS ${proximo}`
  return traspaso ? `La comunidad no lo quiere en ${liga}` : 'La comunidad no lo quiere en la FMS'
}

function efectos(i: number): string {
  const { good, fg, lv } = props.de
  if (!good[i]) return '−10 hype · −2 fama'
  const fama = fg?.[i] || 2
  return `+12 hype · +${fama} fama${lv?.[i] ? ' · +3 nivel' : ''}${fama === FAMA_DESCONOCIDO ? ' · ¡el desconocido se da a conocer!' : ''}`
}

const v = useJuego(() => {
  const { key, j, ep, vs, day, ids, good } = props.de
  const { year } = temporada()
  const liga = ldef(key)!.name
  return {
    antetitulo: `🎤 La comunidad opina · ${fmtDay(year, day)}`,
    titulo: ep ? `Extraplayer de ${liga} (J${j + 1})${vs ? ` · contra ${freestyler(vs)?.name ?? '—'}` : ''}` : `Exhibición de ${liga} (J${j + 1})`,
    invitados: ids.map((id, i) => ({ quien: freestyler(id), gusta: good[i], veredicto: veredicto(i, liga, year + 1), efectos: efectos(i) })),
  }
})

function seguir(): void {
  closeModal()
  render()
}
</script>

<template>
  <div class="st-kicker"><Texto :t="v.antetitulo" /></div>
  <h3 style="margin:4px 0 12px">{{ v.titulo }}</h3>
  <div class="ex-verdicts">
    <div v-for="i in v.invitados" :key="i.quien.id" :class="['ex-v', i.gusta ? 'good' : 'bad']"><Retrato etiqueta="span" class="fm-face" :de="i.quien" /><div><b>{{ i.quien.name }}</b><div>{{ i.veredicto }}</div><small :class="i.gusta ? 'pos-v' : 'neg-v'">{{ i.efectos }}</small></div></div>
  </div>
  <div class="modal-actions"><button class="btn primary" @click="seguir">Seguir</button></div>
</template>
