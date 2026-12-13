<script setup lang="ts">
import { djBy, djImg, djTxt } from '../../juego/staff/djs.js'
import { spkBy, spkImg, spkList, spkTxt } from '../../juego/staff/hosts.js'
import { jdBy, jdImg, jdList } from '../../juego/staff/jurados.js'
import type { Staff } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import Panel from '../mundo/Panel.vue'

/** Host, DJ y jurado de la temporada, ya sin poder cambiarlos. */
const props = defineProps<{ clave: string }>()

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const hosts = (spkList(L) as string[]).map(spkBy).filter(Boolean) as Staff[]
  const dj = L.dj ? (djBy(L.dj) as Staff | undefined) : undefined
  return {
    conEfecto: [
      ...hosts.map((h) => ({ papel: '🎙️ Host', nombre: h.name, foto: spkImg(h) as string | null, efecto: spkTxt(h, props.clave) as string })),
      ...(dj ? [{ papel: '🎧 DJ', nombre: dj.name, foto: djImg(dj) as string | null, efecto: djTxt(dj, props.clave) as string }] : []),
    ],
    jurado: ((jdList(s, props.clave) as string[]).map(jdBy).filter(Boolean) as Staff[]).map((j) => ({ nombre: j.name, foto: jdImg(j) as string | null })),
  }
})
</script>

<template>
  <Panel titulo="Host, DJ y jurado" class="staff-vivo">
    <div v-for="p in v.conEfecto" :key="p.nombre" class="mu-fila"><img v-if="p.foto" :src="p.foto" alt="" class="staff-foto"><div class="mu-t"><b>{{ p.nombre }}</b><small><Texto :t="p.papel" /></small></div><p><Texto :t="p.efecto" /></p></div>
    <div v-if="v.jurado.length" class="staff-jurado"><div v-for="j in v.jurado" :key="j.nombre"><img v-if="j.foto" :src="j.foto" alt="" class="staff-foto"><span><b>{{ j.nombre }}</b><small>Jurado</small></span></div></div>
  </Panel>
</template>
