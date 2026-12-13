<script setup lang="ts">
import { ref, watch } from 'vue'
import { fMatch } from '../../juego/datos/constantes.js'
import { edList } from '../../juego/nucleo/competidores-propios.js'
import type { Freestyler } from '../../tipos'
import { estado, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import { Texto } from '../comunes/Texto'
import { openEditFS, openSettings } from './ventanas'

/** Elegir a quién editar. Sin partida, solo los que has creado tú. */
type Editable = Freestyler & { _base?: boolean }

const MOSTRADOS = 80

const { company, ui } = estado()
const texto = ref<string>(ui.edQ ?? '')
watch(texto, (nuevo) => { ui.edQ = nuevo })

const explicacion = company
  ? `Los cambios se aplican a la partida del slot ${ui.slot || 1}. De los freestylers reales puedes cambiar nivel, fama, hype y estilo; de los creados por ti, también el nombre y la foto.`
  : 'Sin partida cargada solo puedes editar a tus competidores creados (nombre, foto y estilo).'

const v = useJuego(() => {
  const todos = edList() as Editable[]
  return {
    vacio: todos.length ? 'Nadie coincide con la búsqueda.' : 'Aún no has creado competidores.',
    lista: todos
      .filter((f) => fMatch(f, texto.value.toLowerCase()))
      .sort((a, b) => Number(!!b.custom) - Number(!!a.custom) || b.fama - a.fama || a.name.localeCompare(b.name))
      .slice(0, MOSTRADOS)
      .map((f) => ({ f, nivel: f.nivel, fama: f.fama, hype: Math.round(f.hype ?? 0) })),
  }
})
</script>

<template>
  <h3><Texto t="✏️ Modo editor" /></h3>
  <p class="step-note" style="margin-bottom:8px">{{ explicacion }}</p>
  <input id="edQ" v-model="texto" placeholder="Buscar por nombre o país">
  <div class="pick-grid rep-grid ed-grid">
    <div v-for="{ f, nivel, fama, hype } in v.lista" :key="f.id" class="pick-item" @click="openEditFS(f.id)">
      <Avatar :de="f" :tam="32" :letra="15" />
      <div style="min-width:0;"><div class="pname">{{ f.name }}<template v-if="f.custom">{{ ' ' }}<span class="tag-mini">tuyo</span></template></div><EtiquetaEstilo :de="f" /><div class="pcountry">{{ f.country }}</div></div>
      <div class="pick-stats"><template v-if="!f._base">Nivel <b>{{ nivel }}</b><br>Fama <b>{{ fama }}</b><br>Hype <b>{{ hype }}</b></template></div>
    </div>
    <div v-if="!v.lista.length" class="step-note">{{ v.vacio }}</div>
  </div>
  <div class="modal-actions"><button class="btn" @click="openSettings">Volver</button></div>
</template>
