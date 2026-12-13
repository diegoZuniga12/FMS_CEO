<script setup lang="ts">
import type { Tuit as DatosTuit } from '../../tipos'
import LogoCabecera from '../comunes/LogoCabecera.vue'
import { Texto } from '../comunes/Texto'
import { seguir } from '../shows/espectaculo'
import Tuit from './Tuit.vue'
import type { Veredicto } from './veredictos'

/** Marco de lo que se publica en redes: a un lado la noticia (slot) y al otro lo que se dice de ella. */
defineProps<{
  clave: string
  titulo: string
  /** Lo que es tendencia, sin la almohadilla. */
  etiqueta: string
  muro: { n: number; de: DatosTuit }[]
  /** Ya no queda nada por revelar. */
  completo: boolean
  /** null: todavía no se sabe. Sin él, no se deja sitio. */
  veredicto?: Veredicto | null
}>()

defineEmits<{ todo: [] }>()

const tono = (delta: number): string => (delta > 0 ? 'pos' : delta < 0 ? 'neg' : '')
</script>

<template>
  <h3 class="lu-title"><LogoCabecera :clave="clave" /> {{ titulo }}</h3>
  <div class="lu-wrap">
    <slot></slot>
    <div class="lu-x"><div class="lu-xhead"><span class="lu-xlogo">𝕏</span> Tendencias · <b>#{{ etiqueta }}</b></div><div class="lu-feed"><Tuit v-for="t in muro" :key="t.n" :de="t.de" /></div></div>
  </div>
  <div v-if="veredicto !== undefined" class="lu-res">
    <template v-if="veredicto"><span :class="['lu-verdict', tono(veredicto.delta)]"><Texto :t="veredicto.texto" imagenes /></span> {{ veredicto.de }} <b>{{ veredicto.delta >= 0 ? '+' : '' }}{{ veredicto.delta }}{{ veredicto.sufijo }}</b></template>
  </div>
  <div class="modal-actions"><button class="btn" :disabled="completo" @click="$emit('todo')">Revelar todo</button><button class="btn primary" @click="seguir">Seguir</button></div>
</template>
