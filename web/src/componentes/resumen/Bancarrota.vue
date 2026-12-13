<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { toMenu } from '../../pantallas/menu.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { empresa, estado, useJuego } from '../../vue/juego'
import Estrellas from '../comunes/Estrellas.vue'
import { Texto } from '../comunes/Texto'
import { showSummary } from './ventanas'

const v = useJuego(() => {
  const { name, lost, money: caja, stars } = empresa()
  const { seasons } = estado()
  const minimo = seasons.at(-1)?.summary?.noLU
  return {
    name, lost, stars,
    caja: money(caja),
    enNegativo: caja < 0,
    motivo: minimo ? `No te llega ni para el line up más barato (${money(minimo)}):` : 'Sin dinero',
    temporadas: seasons.length,
    ligas: seasons.reduce((n, s) => n + Object.keys(s.leagues).length, 0),
  }
})

function volverAlMenu(): void {
  closeModal()
  toMenu()
}
</script>

<template>
  <div class="bk">
    <div class="bk-ic"><Texto t="📉" /></div><div class="bk-k">Fin de la partida</div><h2 class="bk-t">Bancarrota</h2>
    <p class="bk-s">Has endeudado la empresa.</p>
    <p>{{ v.name }} cierra la temporada {{ v.lost }} con <b :class="{ neg: v.enNegativo }">{{ v.caja }}</b> en caja. {{ v.motivo }} no puedes pagar ningún line up y las FMS se quedan sin dueño.</p>
    <div class="bk-st"><div><b>{{ v.temporadas }}</b><small>temporada{{ v.temporadas === 1 ? '' : 's' }}</small></div><div><b><Estrellas :n="v.stars" /></b><small>estrellas</small></div><div><b>{{ v.ligas }}</b><small>ligas organizadas</small></div></div>
  </div>
  <div class="modal-actions"><button class="btn" @click="showSummary(true)">Ver resumen</button><button class="btn primary" @click="volverAlMenu">Volver al menú</button></div>
</template>
