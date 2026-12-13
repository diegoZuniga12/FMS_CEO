<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { waTime } from '../../juego/eventos/whatsapp.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import type { EventoUnico } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Botones from '../comunes/Botones.vue'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'
import { responder } from './respuestas'

/** Un freestyler te escribe y le contestas. */
const props = defineProps<{ ev: EventoUnico }>()

const cuerpo = ref<HTMLElement>()

const v = useJuego(() => {
  const chat = props.ev.chats![props.ev.ci ?? 0]!
  return {
    quien: freestyler(chat.fid),
    fecha: fmtDay(temporada().year, props.ev.day),
    mensajes: chat.msgs.map(({ w, t }, i) => ({ texto: t, aviso: w === 'sys', mio: w === 'me', hora: waTime(i) })),
    respuestas: responder(props.ev),
  }
})

// se ven los últimos mensajes
onMounted(() => { if (cuerpo.value) cuerpo.value.scrollTop = cuerpo.value.scrollHeight })
</script>

<template>
  <div class="wa">
    <div class="wa-head"><span class="wa-back">‹</span><Retrato etiqueta="span" class="wa-av" :de="v.quien" /><div class="wa-who"><b>{{ v.quien.name }}</b><small>en línea</small></div><span class="wa-ic"><Texto t="📞" /></span></div>
    <div ref="cuerpo" class="wa-body">
      <div class="wa-day">{{ v.fecha }}</div>
      <template v-for="(m, i) in v.mensajes" :key="i">
        <div v-if="m.aviso" class="wa-sys"><Texto :t="m.texto" /></div>
        <div v-else :class="['wa-msg', m.mio ? 'me' : 'them']"><span><Texto :t="m.texto" /></span><small>{{ m.hora }}<template v-if="m.mio">{{ ' ' }}<b class="wa-tick">✓✓</b></template></small></div>
      </template>
    </div>
  </div>
  <Botones class="wa-acts" :de="v.respuestas" />
</template>
