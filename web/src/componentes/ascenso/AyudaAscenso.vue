<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { Texto } from '../comunes/Texto'
</script>

<template>
  <div class="tut">
    <div class="tut-icon"><Texto t="⬆️" /></div>
    <h3>Ascenso</h3>
    <ul class="tut-list">
      <li><b>Ranking de ascenso.</b> Cada FMS nacional tiene un ranking con los competidores de su país que no están en ella. Suman puntos en las competiciones under y en Red Bull. Al acabar la temporada <b>sube el primero</b>.</li>
      <li><b>Puntos under</b> (por batalla ganada): octavos +1.000 · cuartos +1.500 · semifinales +1.750 · final +1.500. La Monster Fu no da puntos de ascenso.</li>
      <li><b>Puntos Red Bull</b> (nacionales y Plazas): +500 por participar · octavos +1.500 · cuartos +1.500 · semifinales +2.000 · 3er puesto +500 · final +1.500. En la Internacional, el doble. Los puntos van al ranking del país de cada competidor.</li>
      <li><b>FMS Under</b> (desde 1 ★). Un torneo de 8 competidores de cada país (menos de 85 de nivel y de fama) que va después de la última jornada de su liga. <b>Sube el campeón.</b></li>
      <li><b>El que asciende</b> entra fijo en el line up de la temporada siguiente: no se puede quitar. Si rechaza estar en la FMS, entra el segundo.</li>
      <li><b><Texto t="⚔️ Vida o muerte." /></b> El 8º de la liga juega un play off contra el 2º del ascenso en la primera batalla de la J1 de la temporada siguiente. Si gana el de abajo, ocupa su sitio. En el formato de 11 Jornadas hay dos: el 10º contra el 2º y el 9º contra el 3º (con FMS Under, el campeón contra el 10º y el finalista contra el 9º), y descienden el 11º y el 12º. En el formato de 5 Jornadas es la batalla de extraplayer de ese competidor.</li>
    </ul>
  </div>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Entendido</button></div>
</template>
