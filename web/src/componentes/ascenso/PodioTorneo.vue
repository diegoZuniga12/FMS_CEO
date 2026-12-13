<script setup lang="ts">
import { fname } from '../../juego/nucleo/estado.js'
import type { Freestyler } from '../../tipos'
import { freestyler } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'

/** Resultado de un torneo under: podio y quiénes lo jugaron. Sin `tercero`, esa fila no sale. */
const props = defineProps<{
  titulo: string
  campeon: string | null | undefined
  subcampeon: string | null | undefined
  tercero?: string | null
  participantes?: string[]
}>()

const gente = (props.participantes ?? []).map((id): Freestyler | undefined => freestyler(id)).filter((f) => !!f)
</script>

<template>
  <div class="sum-row"><span><Texto :t="`🏆 ${titulo}`" /></span><b>{{ fname(campeon) }}</b></div>
  <div class="sum-row"><span>Subcampeón</span><span>{{ fname(subcampeon) }}</span></div>
  <div v-if="tercero !== undefined" class="sum-row"><span>3º</span><span>{{ fname(tercero) }}</span></div>
  <div class="sum-sec">Participantes</div>
  <div class="un-people"><span v-for="f in gente" :key="f.id" class="un-p"><Avatar :de="f" :tam="22" /> {{ f.name }}</span></div>
</template>
