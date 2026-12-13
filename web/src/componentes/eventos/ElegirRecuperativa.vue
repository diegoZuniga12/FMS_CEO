<script setup lang="ts">
import { fMatch } from '../../juego/datos/constantes.js'
import { exhibCost, exhibEligible } from '../../juego/eventos/exhibiciones.js'
import { UQ_UNAV, uqRecupDays, uqSetUnavail } from '../../juego/eventos/unicos.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { EventoUnico, Freestyler } from '../../tipos'
import { estado, freestyler, temporada, useJuego } from '../../vue/juego'
import TarjetaInvitado from '../exhibicion/TarjetaInvitado.vue'
import CalendarioRecuperativa from './CalendarioRecuperativa.vue'
import MarcoEvento from './MarcoEvento.vue'

/** Alguien falta a una jornada: hay que elegir una exhibición para su rival y el día en que se recupera la batalla. */
const props = defineProps<{ ev: EventoUnico }>()

const MOSTRADOS = 40

function explicar({ fid, rival, why, mis = [] }: EventoUnico): string {
  const motivo = why || (UQ_UNAV as Record<string, { why?: unknown }>)[freestyler(fid!).name]?.why
  const batallas = mis.length > 1 ? `sus ${mis.length} batallas se jugarán` : 'la batalla se jugará'
  return `${freestyler(fid!).name} ${motivo}. ${freestyler(rival!).name} hará una exhibición en su lugar y ${batallas} en una recuperativa antes de la siguiente jornada.`
}

const v = useJuego(() => {
  const s = temporada()
  const { uqQ: texto = '', uqGuest: invitado = null, uqDay: dia = null } = estado().ui as { uqQ?: string; uqGuest?: string | null; uqDay?: number | null }
  return {
    texto, invitado, dia,
    titulo: `${freestyler(props.ev.fid!).name} no podrá estar en la J${props.ev.j! + 1}`,
    explicacion: explicar(props.ev),
    rival: freestyler(props.ev.rival!).name,
    nombreInvitado: invitado ? freestyler(invitado)?.name : undefined,
    fecha: dia == null ? '' : (fmtDay(s.year, dia) as string),
    dias: uqRecupDays(s, props.ev) as number[],
    lista: (exhibEligible(s, props.ev.key) as Freestyler[])
      .filter((f) => fMatch(f, texto.toLowerCase()))
      .sort((a, b) => b.fama - a.fama)
      .slice(0, MOSTRADOS)
      .map((f) => ({ f, cobra: exhibCost(f, props.ev.key) as number })),
  }
})

function cambiar(cambios: Record<string, string | number>): void {
  Object.assign(estado().ui, cambios)
  render()
}
</script>

<template>
  <MarcoEvento seccion="📵 Baja" :dia="ev.day" :titulo="v.titulo" :cara="ev.fid">
    <p>{{ v.explicacion }}</p>
    <div class="uq-split">
      <div class="uq-left">
        <div class="field-label" style="margin-top:10px">Rival de {{ v.rival }} en la exhibición<template v-if="v.nombreInvitado">: <b style="color:var(--white)">{{ v.nombreInvitado }}</b></template></div>
        <input id="uqQ" class="ex-q" placeholder="Buscar por nombre o país" :value="v.texto" @input="cambiar({ uqQ: ($event.target as HTMLInputElement).value })">
        <div class="pick-grid uq-grid"><TarjetaInvitado v-for="i in v.lista" :key="i.f.id" :de="i.f" :cobra="i.cobra" :elegido="v.invitado === i.f.id" @click="cambiar({ uqGuest: i.f.id })" /></div>
      </div>
      <div class="uq-right">
        <div class="field-label" style="margin-top:10px">Fecha de la recuperativa<template v-if="v.fecha">: <b style="color:var(--white)">{{ v.fecha }}</b></template></div>
        <CalendarioRecuperativa :ev="ev" :dias="v.dias" :elegido="v.dia" @elegir="cambiar({ uqDay: $event })" />
      </div>
    </div>
  </MarcoEvento>
  <div class="modal-actions"><button class="btn primary" :disabled="!v.invitado || v.dia == null" @click="uqSetUnavail(ev.id, v.invitado, v.dia)">Confirmar</button></div>
</template>
