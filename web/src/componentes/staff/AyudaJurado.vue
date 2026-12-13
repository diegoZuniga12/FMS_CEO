<script setup lang="ts">
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { Texto } from '../comunes/Texto'
</script>

<template>
  <div class="tut">
    <div class="tut-icon"><Texto t="⚖️" /></div>
    <h3>Cómo funcionan los jurados</h3>
    <ul class="tut-list">
      <li><b>5 jurados por liga</b>, también en la World Series y en el Internacional. Sus nombres salen en la tabla de votos de cada batalla.</li>
      <li><b><Texto t="🏠 Compatriotas." /></b> Un jurado puntúa un poco mejor a los competidores de su mismo país.</li>
      <li><b><Texto t="❤️ Predilección." imagenes /></b> Cada jurado tiene uno o dos estilos favoritos y puntúa un poco mejor a quien los tiene.</li>
      <li><b><Texto t="✈️ Viajes." /></b> Los jurados de fuera del país de la liga cuestan 100 € más.</li>
      <li><b><Texto t="🎤 Competidores." /></b> Si un competidor está de jurado no puede competir en ninguna liga, y solo puede ser jurado de una liga nacional (en la World Series sí se pueden repetir).</li>
      <li><b><Texto t="⚡ Pasivas." /></b> Algunos jurados tienen además un efecto especial.</li>
    </ul>
  </div>
  <div class="modal-actions"><button class="btn primary" @click="closeModal()">Entendido</button></div>
</template>
