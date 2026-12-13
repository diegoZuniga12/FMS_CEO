<script setup lang="ts">
import { fuDef } from '../../juego/competiciones/ascenso.js'
import { ldef } from '../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { dineroCorto } from '../../vue/dinero'
import { fmtViews } from '../../juego/simulacion/batallas-fms.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { FmsUnder } from '../../tipos'
import { temporada } from '../../vue/juego'
import PodioTorneo from './PodioTorneo.vue'

/** FMS Under ya jugada, al pulsarla en el calendario. */
const { clave, fu } = defineProps<{ clave: string; fu: FmsUnder }>()

const logo = (EXTRA_IMG as Record<string, string>).fms_under
const nombre = (fuDef(clave) as { name: string }).name
const balance = fu.money ?? 0
</script>

<template>
  <h3><img v-if="logo" class="un-logo" :src="logo" alt="">{{ nombre }} {{ temporada().year }}</h3>
  <PodioTorneo :titulo="`Campeón · asciende a ${ldef(clave)!.name}`" :campeon="fu.champion" :subcampeon="fu.runnerUp" :tercero="fu.third ?? null" :participantes="fu.participants" />
  <p class="step-note" style="margin-top:8px">{{ fmtViews(fu.views ?? 0) }} visitas · balance {{ balance >= 0 ? '+' : '' }}{{ dineroCorto(balance) }}</p>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Cerrar</button></div>
</template>
