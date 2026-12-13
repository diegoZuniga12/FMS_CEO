<script setup lang="ts">
import { rint } from '../../juego/datos/generador-freestylers.js'
import { twColor } from '../../juego/redes/textos.js'
import type { Tuit } from '../../tipos'
import { Texto } from '../comunes/Texto'
import { colorCuenta, ICONOS_X, partirTuit } from './tuit'

const { de } = defineProps<{ de: Tuit }>()

const inicial = (de.n || de.h)[0]!.toUpperCase()
const trozos = partirTuit(de.text)
const pie = [
  { icono: ICONOS_X.respuestas, cuenta: String(de.cm ?? rint(0, 90)) },
  { icono: ICONOS_X.retuits, cuenta: String(de.rts) },
  { icono: ICONOS_X.megusta, cuenta: de.likes.toLocaleString('es-ES') },
]
</script>

<template>
  <div class="tw" :style="`--twc:${twColor(de.c)}`">
    <div class="tw-av" :style="`background:${colorCuenta(de.h)}`"><img v-if="de.img" :src="de.img" alt=""><template v-else>{{ inicial }}</template></div>
    <div class="tw-body">
      <div class="tw-head"><b><Texto :t="de.n" imagenes /></b><svg v-if="de.v" class="tw-ver" viewBox="0 0 24 24" aria-label="Verificado"><path fill="#1d9bf0" :d="ICONOS_X.insignia" /><path fill="#fff" :d="ICONOS_X.visto" /></svg><span>@{{ de.h }} · {{ de.min }} min</span></div>
      <div class="tw-txt"><template v-for="(t, i) in trozos" :key="i"><span v-if="t.mencion" class="tw-at">{{ t.texto }}</span><Texto v-else :t="t.texto" imagenes /></template></div>
      <div class="tw-foot"><span v-for="(p, i) in pie" :key="i"><svg viewBox="0 0 24 24"><path fill="currentColor" :d="p.icono" /></svg> {{ p.cuenta }}</span></div>
    </div>
  </div>
</template>
