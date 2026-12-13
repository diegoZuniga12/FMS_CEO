<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { djBy, djImg, djTxt, intlDjCands } from '../../juego/staff/djs.js'
import { elegirDj } from '../../juego/staff/internacional.js'
import type { Staff } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import TarjetaIntl, { type FichaIntl } from './TarjetaIntl.vue'
import { abrirStaffInternacional } from './ventanas-staff'

const v = useJuego(() => {
  const candidatos = (intlDjCands(temporada()).map(djBy) as (Staff | undefined)[]).filter((d) => !!d).sort((a, b) => b.cost - a.cost)
  return {
    elegido: (estado().ui.idj ?? null) as string | null,
    candidatos: candidatos.map((d): FichaIntl => ({ nombre: d.name, foto: djImg(d), pais: d.country ?? '', efectos: [`🎧 ${djTxt(d, INTL.key)}`] })),
  }
})
</script>

<template>
  <h3><Texto :t="`🎧 DJ del ${INTL.name}`" /></h3>
  <p class="step-note">Elige <b>1</b> de los DJs de tus ligas.</p>
  <div class="spk-grid"><TarjetaIntl v-for="c in v.candidatos" :key="c.nombre" :de="c" :elegido="v.elegido === c.nombre" @pulsar="elegirDj(c.nombre)" /></div>
  <div class="modal-actions"><button class="btn primary" :disabled="!v.elegido" @click="abrirStaffInternacional()">Listo</button></div>
</template>
