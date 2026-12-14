<script setup lang="ts">
import { wsClearEp, wsDraft, wsEpFee, wsSlot } from '../../juego/competiciones/world-series.js'
import { dineroCorto } from '../../vue/dinero'
import { freestyler, useJuego } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'
import ElegirExtraplayer from './ElegirExtraplayer.vue'
import type { BorradorWs } from './world-series'

/** Batalla contra un extraplayer: a la izquierda quién de la liga lo reta y a la derecha el invitado. */
const props = defineProps<{ clave: string; i: number; competidor: string | null; extra: string | null; activo: boolean; fijo: boolean }>()

const v = useJuego(() => ({
  competidor: props.competidor ? freestyler(props.competidor) : null,
  extra: props.extra ? freestyler(props.extra) : null,
  cobra: props.extra ? dineroCorto(wsEpFee(freestyler(props.extra), props.clave)) : '',
}))

function elegirInvitado(): void {
  if (!props.activo) wsSlot(props.clave, props.i)
  if ((wsDraft(props.clave) as BorradorWs).slot === props.i) abrirVentana(ElegirExtraplayer, { clave: props.clave, i: props.i }, { clase: 'mu invitar', tema: props.clave })
}
</script>

<template>
  <div :class="['cruce-extra', { activo }]">
    <button type="button" :disabled="fijo" :aria-pressed="activo" @click="wsSlot(clave, i)"><Retrato v-if="v.competidor" class="match-foto" :de="v.competidor" etiqueta="span" /><span v-else class="match-foto nadie">?</span><strong>{{ v.competidor?.name ?? 'Competidor' }}</strong></button>
    <button type="button" :disabled="fijo" @click="elegirInvitado"><Retrato v-if="v.extra" class="match-foto" :de="v.extra" etiqueta="span" /><span v-else class="match-foto nadie">+</span><strong>{{ v.extra?.name ?? `Extraplayer ${i + 1}` }}<small v-if="v.extra">{{ fijo ? 'Vida o muerte' : v.cobra }}</small></strong></button>
    <button v-if="(competidor || extra) && !fijo" type="button" class="cruce-extra-fuera" :aria-label="`Quitar el extraplayer ${i + 1}`" @click="wsClearEp(clave, i)"><Texto t="✕" /></button>
  </div>
</template>
