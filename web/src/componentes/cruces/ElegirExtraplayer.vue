<script setup lang="ts">
import { wsDraft, wsEpFee, wsPickX } from '../../juego/competiciones/world-series.js'
import { isJudgeOf } from '../../juego/eventos/exhibiciones.js'
import { isSpeakerId } from '../../juego/staff/hosts.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { estado, temporada, useJuego } from '../../vue/juego'
import ElegirInvitado from '../exhibicion/ElegirInvitado.vue'
import type { BorradorWs } from './world-series'

/** Ventana para invitar a un extraplayer. Al elegirlo se cierra; si se niega a venir, sigue abierta. */
const props = defineProps<{ clave: string; i: number }>()

const extra = (): string | null => (wsDraft(props.clave) as BorradorWs).eps[props.i]!.x

const v = useJuego(() => {
  const s = temporada()
  const { competitors } = s.leagues[props.clave]!
  return {
    elegido: extra(),
    invitados: estado().freestylers
      .filter((f) => !competitors.includes(f.id) && !isJudgeOf(s, f.id, props.clave) && !isSpeakerId(s, f.id))
      .map((f) => ({ f, cobra: wsEpFee(f, props.clave) as number })),
  }
})

function elegir(id: string): void {
  wsPickX(props.clave, id)
  if (extra() === id) closeModal()
}
</script>

<template>
  <div class="mu-cab"><div><h3>Extraplayer {{ i + 1 }}</h3><p>Viene a una sola batalla de esta jornada. Puedes repetir con alguien que ya haya venido.</p></div></div>
  <ElegirInvitado id="extraplayer" :invitados="v.invitados" :elegidos="v.elegido ? [v.elegido] : []" :columnas="6" @elegir="elegir" />
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
