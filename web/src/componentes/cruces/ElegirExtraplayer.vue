<script setup lang="ts">
import { wsEpFee, wsPickX } from '../../juego/competiciones/world-series.js'
import { fMatch } from '../../juego/datos/constantes.js'
import { isJudgeOf } from '../../juego/eventos/exhibiciones.js'
import { isSpeakerId } from '../../juego/staff/hosts.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { estado, temporada, useJuego } from '../../vue/juego'
import TarjetaInvitado from '../exhibicion/TarjetaInvitado.vue'

const props = defineProps<{ clave: string; n: number; elegido: string | null }>()

const CUANTOS = 40

const v = useJuego(() => {
  const s = temporada()
  const { competitors } = s.leagues[props.clave]!
  const texto: string = estado().ui.wsQ ?? ''
  return {
    texto,
    invitados: estado().freestylers
      .filter((f) => !competitors.includes(f.id) && !isJudgeOf(s, f.id, props.clave) && !isSpeakerId(s, f.id) && fMatch(f, texto))
      .sort((a, b) => b.fama - a.fama)
      .slice(0, CUANTOS)
      .map((f) => ({ f, cobra: wsEpFee(f, props.clave) as number })),
  }
})

function buscar(e: Event): void {
  estado().ui.wsQ = (e.target as HTMLInputElement).value
  render()
}
</script>

<template>
  <p class="step-note" style="margin:8px 0">Toca arriba al competidor que se enfrentará al extraplayer {{ n }} (cada uno solo una vez en la temporada) y elige aquí al extraplayer. Se puede repetir extraplayer.</p>
  <input id="wsQ" class="ex-q" placeholder="Buscar extraplayer por nombre o país" :value="v.texto" @input="buscar">
  <div class="pick-grid ex-grid"><TarjetaInvitado v-for="i in v.invitados" :key="i.f.id" :de="i.f" :cobra="i.cobra" :elegido="elegido === i.f.id" @click="wsPickX(clave, i.f.id)" /></div>
</template>
