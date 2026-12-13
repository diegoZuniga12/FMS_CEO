<script setup lang="ts">
import { START_MONEY } from '../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { money } from '../../juego/nucleo/fechas.js'
import { sandboxUnlocked } from '../../juego/nucleo/guardado.js'
import { crearPartida, GAME_MODES } from '../../juego/nucleo/partida.js'
import { toMenu } from '../../pantallas/menu.js'
import { render, toast } from '../../pantallas/nucleo/interfaz.js'
import { estado, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import Muro from './Muro.vue'

const imagenes = EXTRA_IMG as Record<string, string>

const v = useJuego(() => {
  const { ui } = estado()
  const conSandbox: boolean = sandboxUnlocked()
  const modo: string = ui.gameMode === 'sandbox' && !conSandbox ? 'empresario' : ui.gameMode || 'empresario'
  return {
    modo,
    modos: GAME_MODES.map((m) => ({ clave: m.k, nombre: m.name, texto: m.txt, imagen: imagenes[m.img], bloqueado: m.k === 'sandbox' && !conSandbox })),
    nombre: (ui.ngName || 'FMS') as string,
    importados: ui.importedPool ? (ui.importedPool.length as number) : null,
    slot: ui.slot || 1,
  }
})

function cambiar(clave: 'gameMode' | 'importedPool', valor: string | null): void {
  estado().ui[clave] = valor
  render()
}

function elegirModo(modo: { clave: string; bloqueado: boolean }): void {
  if (modo.bloqueado) toast('Completa una temporada con 5 estrellas en una partida Empresario o Pandemia para desbloquear el Sandbox.')
  else cambiar('gameMode', modo.clave)
}

function importar(): void {
  document.getElementById('poolFileInput')!.click()
}

// el campo se puede dejar vacío: entonces la empresa se llama FMS
let escrito = v.value.nombre
function escribir(e: Event): void {
  escrito = (e.target as HTMLInputElement).value
  estado().ui.ngName = escrito
}
</script>

<template>
  <div class="portada tenue"><Muro />
  <div class="welcome">
    <div class="hero" style="display:block;">
      <h1>Eres el CEO de FMS</h1>
      <p v-if="v.modo === 'sandbox'">Modo Sandbox: 5 estrellas, todas las ligas, la World Series y el Internacional desbloqueados, y dinero infinito. Monta las FMS que quieras.</p>
      <p v-else>Empiezas con 0 estrellas, {{ money(START_MONEY) }} y una sola liga. Cada temporada que completas sumas 1 estrella y desbloqueas una liga más (con 3★ y 4 ligas, el Internacional). Ficha a los 10 freestylers, reparte las 9 jornadas por el año y haz crecer la empresa hasta las 5 estrellas.<template v-if="v.modo === 'pandemia'">{{ ' ' }}<b>Modo Pandemia:</b> sin público, así que solo ganas dinero con las visitas y los patrocinadores.</template></p>
    </div>
    <div class="step" style="margin-top:16px;">
      <span class="field-label">Modo de juego</span>
      <div class="mode-grid">
        <button v-for="m in v.modos" :key="m.clave" :class="['mode-card', { locked: m.bloqueado, on: m.clave === v.modo }]" :aria-disabled="m.bloqueado || undefined" :aria-pressed="m.bloqueado ? undefined : m.clave === v.modo" @click="elegirModo(m)">
          <img v-if="m.imagen" :src="m.imagen" alt="">
          <b><Texto :t="m.bloqueado ? `🔒 ${m.nombre}` : m.nombre" /></b>
          <small>{{ m.bloqueado ? 'Bloqueado. Se desbloquea cuando llegues al modo infinito (5 estrellas) en una partida Empresario o Pandemia.' : m.texto }}</small>
        </button>
      </div>
      <label class="field-label" for="ng_name">Nombre de la empresa</label>
      <input id="ng_name" :value="escrito" style="width:100%; margin-bottom:14px;" @input="escribir">
      <span class="field-label">Freestylers</span>
      <p class="step-note" style="margin-bottom:10px;">
        <template v-if="v.importados">Usarás <b>{{ v.importados }}</b> freestylers importados de tu gestor.</template>
        <template v-else>Por defecto se carga el preset de freestylers reales de las FMS (nivel y fama estimados). También puedes importar tu lista desde el JSON que exporta tu gestor de temporadas.</template>
      </p>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn" @click="importar">Importar freestylers (.json)</button>
        <button v-if="v.importados" class="btn ghost" @click="cambiar('importedPool', null)">Usar generados</button>
        <div class="top-spacer"></div>
        <button class="btn primary" @click="crearPartida(escrito)">Empezar partida</button>
      </div>
      <p class="step-note" style="margin-top:14px;">Se guardará en el <b>slot {{ v.slot }}</b>. <button class="btn small ghost" @click="toMenu()">‹ Volver al menú</button></p>
    </div>
  </div></div>
</template>
