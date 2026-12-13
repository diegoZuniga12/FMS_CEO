<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { freestyler, temporada } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { definicionUnder, logoUnder } from '../comunes/logo-under'
import { Texto } from '../comunes/Texto'

/** La primera vez que se juega una competición under: para qué sirve mirar quién la gana. */
const { clave, ids } = defineProps<{ clave: string; ids: string[] }>()

const s = temporada()
const fichados = new Set(s.activeKeys.flatMap((k) => s.leagues[k]!.competitors))
const ganadores = ids.map((id) => ({ quien: freestyler(id), enFms: fichados.has(id) }))
const logo = logoUnder(clave)
const uno = ids.length === 1
const lo = uno ? 'lo' : 'los'
</script>

<template>
  <div class="tut">
    <div class="tut-icon"><img v-if="logo" class="un-logo" style="height:54px" :src="logo" alt=""><Texto v-else t="🟢" /></div>
    <h3>Ha subido el hype {{ uno ? 'del campeón' : 'de los ganadores' }} de {{ definicionUnder(clave).name }}</h3>
    <div class="un-people" style="justify-content:center;margin:10px 0;"><span v-for="g in ganadores" :key="g.quien.id" class="un-p"><Avatar :de="g.quien" :tam="26" /> {{ g.quien.name }}<template v-if="g.enFms">{{ ' ' }}<small>(ya en FMS)</small></template></span></div>
    <p>Las competiciones Under son el escaparate de la escena: quien gana gana hype y la gente empieza a pedirle.</p>
    <p>Prueba a hacer una <b>exhibición</b> con {{ uno ? 'él' : 'los ganadores' }} si no {{ lo }} tienes en FMS: si la comunidad responde bien, es señal de que el público {{ lo }} quiere en la próxima temporada.</p>
  </div>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Entendido</button></div>
</template>
