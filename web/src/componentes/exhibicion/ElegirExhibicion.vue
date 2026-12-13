<script setup lang="ts">
import { fMatch } from '../../juego/datos/constantes.js'
import { exhibCost, exhibEligible, exPick, organizeExhib } from '../../juego/eventos/exhibiciones.js'
import { money } from '../../juego/nucleo/fechas.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { Freestyler } from '../../tipos'
import { estado, freestyler, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import HuecoExhibicion from './HuecoExhibicion.vue'
import TarjetaInvitado from './TarjetaInvitado.vue'

const props = defineProps<{ clave: string }>()

const CUANTOS = 48

const costeDe = (id: string | null): number => {
  const f = id ? freestyler(id) : undefined
  return f ? exhibCost(f, props.clave) : 0
}

const v = useJuego(() => {
  const { ui } = estado()
  const a: string | null = ui[`exA_${props.clave}`] ?? null
  const b: string | null = ui[`exB_${props.clave}`] ?? null
  const texto: string = ui[`exQ_${props.clave}`] ?? ''
  const coste = costeDe(a) + costeDe(b)
  return {
    a, b, texto,
    listo: !!a && !!b && a !== b,
    boton: `Organizar exhibición${coste ? ` · ${money(coste)}` : ''}`,
    invitados: (exhibEligible(temporada(), props.clave) as Freestyler[])
      .filter((f) => fMatch(f, texto.toLowerCase()))
      .sort((x, y) => y.fama - x.fama)
      .slice(0, CUANTOS)
      .map((f) => ({ f, cobra: exhibCost(f, props.clave) as number })),
  }
})

function buscar(e: Event): void {
  estado().ui[`exQ_${props.clave}`] = (e.target as HTMLInputElement).value
  render()
}
</script>

<template>
  <div class="ex-box">
    <div class="ex-h"><Texto t="🎤 Exhibición (opcional)" /></div>
    <p class="step-note">Prueba a dos freestylers que no están en ninguna FMS. Pueden estar compitiendo en otra FMS. Cobran una pequeña parte de su salario (los extranjeros, con sus viajes). Si hacen buena batalla la comunidad los pedirá para la próxima temporada.</p>
    <div class="ex-slots"><HuecoExhibicion :clave="clave" :id="v.a" :n="1" @quitar="exPick(clave, v.a)" /><span class="vs">VS</span><HuecoExhibicion :clave="clave" :id="v.b" :n="2" @quitar="exPick(clave, v.b)" /></div>
    <input :id="`exQ_${clave}`" class="ex-q" placeholder="Buscar por nombre o país" :value="v.texto" @input="buscar">
    <div class="pick-grid ex-grid">
      <TarjetaInvitado v-for="i in v.invitados" :key="i.f.id" :de="i.f" :cobra="i.cobra" :elegido="i.f.id === v.a || i.f.id === v.b" @click="exPick(clave, i.f.id)" />
      <div v-if="!v.invitados.length" class="step-note">Nadie coincide con la búsqueda.</div>
    </div>
    <button class="btn small primary" style="margin-top:8px" :disabled="!v.listo" @click="organizeExhib(clave)">{{ v.boton }}</button>
  </div>
</template>
