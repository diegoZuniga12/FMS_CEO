<script setup lang="ts">
import { cancelExhib, exhibCost, exhibEligible, exPick, organizeExhib } from '../../juego/eventos/exhibiciones.js'
import { money } from '../../juego/nucleo/fechas.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { Freestyler } from '../../tipos'
import { estado, freestyler, temporada, useJuego } from '../../vue/juego'
import ElegirInvitado from './ElegirInvitado.vue'
import LadoExhibicion from './LadoExhibicion.vue'

/** Montar la exhibición de la próxima jornada: los dos que se enfrentan a la izquierda y los invitados a la derecha. */
const props = defineProps<{ clave: string }>()

const preparada = () => {
  const L = temporada().leagues[props.clave]!
  return L.exhib?.[L.played] ?? null
}
const costeDe = (id: string | null): number => (id ? exhibCost(freestyler(id), props.clave) : 0)

const v = useJuego(() => {
  const s = temporada()
  const { ui } = estado()
  const ex = preparada()
  const a: string | null = ex?.a ?? ui[`exA_${props.clave}`] ?? null
  const b: string | null = ex?.b ?? ui[`exB_${props.clave}`] ?? null
  return {
    a, b,
    cerrada: !!ex,
    jornada: s.leagues[props.clave]!.played + 1,
    listo: !!a && !!b && a !== b,
    coste: money(ex?.cost ?? costeDe(a) + costeDe(b)),
    invitados: ex ? [] : (exhibEligible(s, props.clave) as Freestyler[]).map((f) => ({ f, cobra: exhibCost(f, props.clave) as number })),
  }
})

// si alguno se niega o no llega el dinero, el juego lo avisa y la ventana sigue abierta
function organizar(): void {
  organizeExhib(props.clave)
  if (preparada()) closeModal()
}

function cancelar(): void {
  cancelExhib(props.clave)
  closeModal()
}
</script>

<template>
  <div class="mu-cab"><div><h3>Exhibición de la jornada {{ v.jornada }}</h3><p>{{ v.cerrada ? 'A los 7 días de la jornada la comunidad dirá si los quiere en la FMS.' : 'Una batalla extra entre dos que no están en esta FMS. Si lo hacen bien, la comunidad los pedirá la próxima temporada.' }}</p></div></div>
  <div :class="['exhib', { cerrada: v.cerrada }]">
    <div class="exhib-duelo">
      <LadoExhibicion :id="v.a" :clave="clave" :fijo="v.cerrada" @quitar="exPick(clave, v.a)" />
      <span class="exhib-vs">vs</span>
      <LadoExhibicion :id="v.b" :clave="clave" :fijo="v.cerrada" @quitar="exPick(clave, v.b)" />
      <p class="exhib-coste">{{ v.cerrada ? 'Pagado' : 'Coste' }} <b>{{ v.coste }}</b></p>
    </div>
    <ElegirInvitado v-if="!v.cerrada" :id="`ex_${clave}`" :invitados="v.invitados" :elegidos="[v.a, v.b].filter((x): x is string => !!x)" :columnas="5" @elegir="(id) => exPick(clave, id)" />
  </div>
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button><button v-if="v.cerrada" class="btn danger" @click="cancelar">Cancelar y recuperar el dinero</button><button v-else class="btn primary" :disabled="!v.listo" @click="organizar">Organizar exhibición</button></div>
</template>
