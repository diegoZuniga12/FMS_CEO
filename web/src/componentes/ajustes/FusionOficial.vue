<script setup lang="ts">
import { ref } from 'vue'
import { officialClashes } from '../../juego/nucleo/competidores-propios.js'
import { fusionarCompetidor } from '../../juego/nucleo/editor-competidores.js'
import { closeModal, render, toast } from '../../pantallas/nucleo/interfaz.js'
import type { Freestyler } from '../../tipos'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'

/** Competidores que creaste tú (c) y que ya existen en el juego (o): quedarse con los dos o pasar su historial al oficial. */
interface Choque { c: Freestyler & { cid: string }; o: Freestyler }

const pendientes = ref(officialClashes() as Choque[])
const uno = pendientes.value.length === 1

const numeros = (f: Freestyler): string => `Nv ${Math.round(f.nivel)} · Fama ${Math.round(f.fama)}`

function decidir(cids: string[], pasar: boolean): void {
  cids.forEach((cid) => fusionarCompetidor(cid, pasar))
  pendientes.value = officialClashes() as Choque[]
  if (pendientes.value.length) return
  closeModal()
  toast(pasar ? 'Historial pasado al competidor oficial.' : 'Hecho.')
  render()
}

const decidirTodos = (pasar: boolean): void => decidir(pendientes.value.map(({ c }) => c.cid), pasar)
</script>

<template>
  <h3><Texto t="🆕 Ya son oficiales" /></h3>
  <p class="step-note">Creaste {{ uno ? 'este competidor' : 'estos competidores' }} antes de que existiera{{ uno ? '' : 'n' }} en el juego. Puedes pasar su historial (temporadas, palmarés, MVPs, fichajes…) a la versión oficial: las estadísticas serán las del oficial y tu versión deja de estar en esta partida.</p>
  <div class="mg-list">
    <div v-for="{ c, o } in pendientes" :key="c.cid" class="mg-row">
      <div class="mg-who"><Avatar :de="o" :tam="34" /><div style="min-width:0"><b>{{ o.name }}</b><div class="mg-st">Tuyo: {{ numeros(c) }} → Oficial: {{ numeros(o) }}</div></div></div>
      <div class="mg-btns"><button class="btn small" @click="decidir([c.cid], false)">Mantener los dos</button><button class="btn small primary" @click="decidir([c.cid], true)">Pasar historial</button></div>
    </div>
  </div>
  <div v-if="!uno" class="modal-actions"><button class="btn" @click="decidirTodos(false)">Mantener todos</button><button class="btn primary" @click="decidirTodos(true)">Pasar todos</button></div>
</template>
