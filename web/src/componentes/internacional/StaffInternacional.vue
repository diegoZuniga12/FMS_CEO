<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { djBy, djImg, intlDjCands } from '../../juego/staff/djs.js'
import { spkBy, spkImg } from '../../juego/staff/hosts.js'
import { intlJdNeed, intlSpkMax, istConfirm, istReady } from '../../juego/staff/internacional.js'
import { jdBy, jdImg } from '../../juego/staff/jurados.js'
import { estado, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import ApartadoStaff from './ApartadoStaff.vue'
import { abrirDj, abrirJurado, abrirSpeakers } from './ventanas-staff'

const v = useJuego(() => {
  const s = temporada()
  const { ispk, idj, ijd } = estado().ui as { ispk?: string[]; idj?: string | null; ijd?: string[] }
  const listo = istReady()
  const hayDjs = intlDjCands(s).length > 0
  return {
    todo: listo.all as boolean,
    apartados: [
      { icono: '🎙️', titulo: 'Speakers', total: intlSpkMax(s) as number, listo: listo.sp, elegidos: (ispk ?? []).map((nombre) => ({ nombre, foto: spkImg(spkBy(nombre)) })), cambiar: abrirSpeakers },
      ...(hayDjs ? [{ icono: '🎧', titulo: 'DJ', total: 1, listo: listo.dj, elegidos: idj ? [{ nombre: idj, foto: djImg(djBy(idj)) }] : [], cambiar: abrirDj }] : []),
      { icono: '⚖️', titulo: 'Jurado', total: intlJdNeed(s) as number, listo: listo.jd, elegidos: (ijd ?? []).map((nombre) => ({ nombre, foto: jdImg(jdBy(nombre)) })), cambiar: abrirJurado },
    ],
  }
})
</script>

<template>
  <h3><Texto :t="`🌎 Staff del ${INTL.name}`" /></h3>
  <p class="step-note">Elige quién trabaja en el Internacional entre los de tus ligas. Te dejo una propuesta hecha: toca cada apartado para cambiarlo. En el Internacional todos aplican su pasiva completa.</p>
  <div class="ist-list">
    <ApartadoStaff v-for="a in v.apartados" :key="a.titulo" :icono="a.icono" :titulo="a.titulo" :total="a.total" :listo="a.listo" :elegidos="a.elegidos" @cambiar="a.cambiar" />
  </div>
  <div class="modal-actions"><button class="btn primary" :disabled="!v.todo" @click="istConfirm()">Continuar</button></div>
</template>
