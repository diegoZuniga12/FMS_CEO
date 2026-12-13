<script setup lang="ts">
import { estado, useJuego } from '../../vue/juego'
import ListaCompetidores from './ListaCompetidores.vue'
import ListaJurados from './ListaJurados.vue'

const enJurados = useJuego(() => estado().ui.dbTab === 'jd')
</script>

<template>
  <div class="main-menu db-page"><ListaJurados v-if="enJurados" /><ListaCompetidores v-else /></div>
</template>
