<script setup lang="ts">
import ReglaAscenso from '../ascenso/ReglaAscenso.vue'
import ReglaUnder from '../ascenso/ReglaUnder.vue'
import Panel from '../mundo/Panel.vue'
import BarraEmpezar from './BarraEmpezar.vue'
import CabeceraEmpresa from './CabeceraEmpresa.vue'
import CalendarioPretemporada from './CalendarioPretemporada.vue'
import LigasPretemporada from './LigasPretemporada.vue'
import ReglaFormato from './ReglaFormato.vue'
</script>

<template>
  <CabeceraEmpresa />
  <div class="pre">
    <div class="mu-pila"><LigasPretemporada /><CalendarioPretemporada /></div>
    <Panel titulo="Reglas de la temporada"><ReglaFormato /><ReglaAscenso /><ReglaUnder /></Panel>
  </div>
  <BarraEmpezar />
</template>
