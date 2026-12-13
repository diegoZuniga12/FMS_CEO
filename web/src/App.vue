<script setup lang="ts">
import { onMounted } from 'vue'
import { Texto } from './componentes/comunes/Texto'
import { GAME_VERSION } from './juego/nucleo/version.js'
import { arrancar } from './pantallas/index.js'
import { importGameFile, importPoolFile } from './pantallas/nucleo/partida.js'

// en #topbar, #app y #modalRoot pintan render() y abrirVentana()
onMounted(arrancar)
</script>

<template>
  <div id="topbar"></div>
  <div id="app" class="wrap"></div>
  <div id="modalRoot"></div>
  <div id="verTag">{{ GAME_VERSION }}</div>
  <div id="rotateMsg"><div class="rm-ic"><Texto t="📱" /></div><b>Gira el móvil</b><span>FMS CEO se juega en horizontal.</span></div>
  <input id="poolFileInput" type="file" accept="application/json" style="display:none" @change="importPoolFile">
  <input id="gameFileInput" type="file" accept="application/json" style="display:none" @change="importGameFile">
</template>
