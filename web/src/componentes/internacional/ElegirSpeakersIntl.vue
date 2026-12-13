<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { spkBy, spkCountry, spkImg, spkTxt } from '../../juego/staff/hosts.js'
import { elegirSpeaker, intlSpkCands, intlSpkMax } from '../../juego/staff/internacional.js'
import type { Staff } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import TarjetaIntl, { type FichaIntl } from './TarjetaIntl.vue'
import { abrirStaffInternacional } from './ventanas-staff'

const v = useJuego(() => {
  const s = temporada()
  const candidatos = (intlSpkCands(s).map(spkBy) as Staff[]).sort((a, b) => b.cost - a.cost)
  return {
    max: intlSpkMax(s) as number,
    elegidos: [...((estado().ui.ispk ?? []) as string[])],
    candidatos: candidatos.map((sp): FichaIntl => ({ nombre: sp.name, foto: spkImg(sp), pais: spkCountry(sp), efectos: [`🎙️ ${spkTxt(sp, INTL.key)}`] })),
  }
})
</script>

<template>
  <h3><Texto :t="`🎙️ Speakers del ${INTL.name}`" /></h3>
  <p class="step-note">Elige <b>{{ v.max }}</b> de los hosts de tus ligas nacionales.</p>
  <div class="spk-grid"><TarjetaIntl v-for="c in v.candidatos" :key="c.nombre" :de="c" :elegido="v.elegidos.includes(c.nombre)" @pulsar="elegirSpeaker(c.nombre)" /></div>
  <div class="modal-actions"><span class="step-note" style="margin-right:auto">Elegidos <b>{{ v.elegidos.length }}</b>/{{ v.max }}</span><button class="btn primary" :disabled="v.elegidos.length !== v.max" @click="abrirStaffInternacional()">Listo</button></div>
</template>
