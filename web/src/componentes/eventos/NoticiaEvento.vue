<script setup lang="ts">
import { computed } from 'vue'
import { uqClose } from '../../juego/eventos/unicos.js'
import { fmtViews } from '../../juego/simulacion/batallas-fms.js'
import type { EventoUnico } from '../../tipos'
import { freestyler } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import type { Boton } from '../comunes/boton'
import Botones from '../comunes/Botones.vue'
import ParrafoRico from '../comunes/ParrafoRico.vue'
import MarcoEvento from './MarcoEvento.vue'
import type { Noticia } from './noticia'

const props = defineProps<{ ev: EventoUnico; noticia: Noticia }>()

const botones = computed<Boton[]>(() => props.noticia.botones ?? [{ texto: 'Seguir', tipo: 'primary', accion: () => uqClose(props.ev.id) }])
</script>

<template>
  <MarcoEvento :seccion="noticia.seccion" :dia="ev.day" :titulo="noticia.titulo" :cara="noticia.conCara ? ev.fid : undefined">
    <template v-for="(b, i) in noticia.bloques" :key="i">
      <ParrafoRico v-if="'piezas' in b" :de="b" />
      <div v-else-if="'duelo' in b" class="ex-row" :style="`justify-content:center; font-size:${b.letra}px`"><Avatar :de="freestyler(b.duelo[0])" :tam="b.foto" /> {{ freestyler(b.duelo[0]).name }} <span class="vs">vs</span> {{ freestyler(b.duelo[1]).name }} <Avatar :de="freestyler(b.duelo[1])" :tam="b.foto" /></div>
      <div v-else-if="'visitas' in b" class="rv-cmp"><div><small>Antes</small><b>{{ fmtViews(b.visitas[0]) }}</b></div><span class="rv-arrow">→</span><div><small>Después</small><b class="pos-v">{{ fmtViews(b.visitas[1]) }}</b></div></div>
      <div v-else-if="b.redondo" style="text-align:center;margin:4px 0 10px"><img :src="b.logo" :alt="b.alt" style="width:96px;height:96px;border-radius:16px;object-fit:cover"></div>
      <div v-else class="uq-face"><img class="ryker-logo" :src="b.logo" :alt="b.alt"></div>
    </template>
  </MarcoEvento>
  <Botones :de="botones" />
</template>
