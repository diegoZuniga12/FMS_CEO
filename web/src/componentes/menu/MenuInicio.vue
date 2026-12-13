<script setup lang="ts">
import { START_MONEY } from '../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { dbList } from '../../juego/nucleo/base-de-datos.js'
import { lastSlot, slotMeta, SLOTS } from '../../juego/nucleo/guardado.js'
import { ACHIEVEMENTS, achDone } from '../../juego/nucleo/logros.js'
import { menuLoadSlot } from '../../pantallas/menu.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { dineroCorto } from '../../vue/dinero'
import { estado, useJuego } from '../../vue/juego'
import { openSettings } from '../ajustes/ventanas'
import Casillas from '../comunes/Casillas.vue'
import Estrellas from '../comunes/Estrellas.vue'
import FirmaFan from '../comunes/FirmaFan.vue'
import { openAchievements } from '../logros/ventanas'
import Muro from './Muro.vue'

interface Resumen { name: string; mode?: string; stars: number; money: number; year?: number | null }

const logo = (EXTRA_IMG as Record<string, string>).gamelogo

const v = useJuego(() => {
  const n: number | null = lastSlot()
  const m = n ? (slotMeta(n) as Resumen | null) : null
  const guardadas = (SLOTS as number[]).filter((s) => slotMeta(s)).length
  const libres = SLOTS.length - guardadas
  return {
    ultima: n && m ? { n, nombre: m.name, estrellas: m.stars, detalle: `${m.year ? `Temporada ${m.year}` : 'Pretemporada'}, slot ${n}`, caja: m.mode === 'sandbox' ? '∞' : dineroCorto(m.money) } : null,
    guardadas,
    libres: libres ? `${libres} ${libres === 1 ? 'slot libre' : 'slots libres'}` : 'Sin slots libres',
    logros: { hechos: achDone().length, total: ACHIEVEMENTS.length },
    competidores: dbList().length,
  }
})

function ir(modo: 'new' | 'load' | 'db'): void {
  const { ui } = estado()
  ui.menuMode = modo
  if (modo === 'db') ui.dbQ = ''
  render()
}
</script>

<template>
  <div class="portada">
    <Muro />
    <div class="portada-lado">
      <h1 class="portada-marca"><img v-if="logo" :src="logo" alt="" width="160" height="160"><span>FMS <em>CEO</em></span></h1>
      <p class="portada-lema">La liga de freestyle la diriges tú.</p>

      <button v-if="v.ultima" type="button" class="portada-jugar" @click="menuLoadSlot(v.ultima.n)">
        <strong>Continuar</strong>
        <span class="portada-partida"><b>{{ v.ultima.nombre }}</b><small>{{ v.ultima.detalle }}</small></span>
        <span class="portada-partida der"><Estrellas :n="v.ultima.estrellas" /><small>{{ v.ultima.caja }}</small></span>
      </button>
      <button v-else type="button" class="portada-jugar" @click="ir('new')"><strong>Nueva partida</strong><span class="portada-partida der"><b>Una sola liga</b><small>y {{ dineroCorto(START_MONEY) }} para montarla</small></span></button>

      <nav class="portada-menu" aria-label="Menú principal">
        <button v-if="v.ultima" type="button" @click="ir('new')">Nueva partida<small>{{ v.libres }}</small></button>
        <button type="button" @click="ir('load')">Cargar partida<small>{{ v.guardadas === 1 ? '1 guardada' : `${v.guardadas} guardadas` }}</small></button>
        <button type="button" @click="ir('db')">Competidores<small>{{ v.competidores }} en la base de datos</small></button>
        <button type="button" @click="openAchievements()">Logros<small><Casillas :hechas="v.logros.hechos" :total="v.logros.total" que="logros" :sigue="false" /> {{ v.logros.hechos }} de {{ v.logros.total }}</small></button>
        <button type="button" @click="openSettings()">Ajustes</button>
      </nav>
      <FirmaFan />
    </div>
  </div>
</template>
