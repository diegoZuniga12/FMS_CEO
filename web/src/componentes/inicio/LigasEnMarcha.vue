<script setup lang="ts">
import { WS } from '../../juego/datos/constantes.js'
import { temporada } from '../../vue/juego'
import { useMundo } from '../../vue/mundo'
import ResumenAscenso from '../ascenso/ResumenAscenso.vue'
import { estadosElite } from '../liga/elite'
import TablaLigas from '../liga/TablaLigas.vue'
import TarjetaElite from '../liga/TarjetaElite.vue'
import Panel from '../mundo/Panel.vue'

const v = useMundo((c) => { const s = temporada(); return { claves: s.activeKeys.filter((k) => k !== WS.key), elite: estadosElite(c, s).filter((e) => e.puerta.activa) } })
</script>

<template>
  <Panel titulo="Tus ligas">
    <div v-if="v.elite.length" class="elite-fila corta"><TarjetaElite v-for="e in v.elite" :key="e.puerta.clave" :e="e" corta /></div>
    <TablaLigas :claves="v.claves" />
    <ResumenAscenso />
  </Panel>
</template>
