<script setup lang="ts">
import { wsClearEp, wsEpFee, wsSlot } from '../../juego/competiciones/world-series.js'
import { dineroCorto } from '../../vue/dinero'
import { freestyler, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'

const props = defineProps<{ clave: string; i: number; competidor: string | null; extra: string | null; activo: boolean }>()

const v = useJuego(() => ({
  competidor: props.competidor ? freestyler(props.competidor) : null,
  extra: props.extra ? freestyler(props.extra) : null,
  cobra: props.extra ? dineroCorto(wsEpFee(freestyler(props.extra), props.clave)) : '',
}))
</script>

<template>
  <div :class="['ws-ep', { on: activo }]" @click="wsSlot(clave, i)">
    <div class="ws-ep-h">Extraplayer {{ i + 1 }}</div>
    <div class="ex-row">
      <template v-if="v.competidor"><Avatar :de="v.competidor" :tam="24" /> {{ v.competidor.name }}</template><span v-else class="step-note">Competidor…</span>
      <span class="vs">vs</span>
      <template v-if="v.extra">{{ v.extra.name }} <Avatar :de="v.extra" :tam="24" /><small class="step-note">{{ v.cobra }}</small></template><span v-else class="step-note">Extraplayer…</span>
    </div>
    <button v-if="competidor || extra" class="btn small ghost" @click.stop="wsClearEp(clave, i)">Quitar</button>
  </div>
</template>
