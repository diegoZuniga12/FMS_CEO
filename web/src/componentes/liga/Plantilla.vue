<script setup lang="ts">
import { money } from '../../juego/nucleo/fechas.js'
import { isSandbox } from '../../juego/nucleo/partida.js'
import { lgSize } from '../../juego/simulacion/ligas.js'
import { keepRoster, releaseAll, toggleSign } from '../../juego/simulacion/pretemporada.js'
import { empresa, freestyler, temporada, useJuego } from '../../vue/juego'
import { dineroCorto } from '../../vue/dinero'
import Retrato from '../comunes/Retrato.vue'
import { nominaDe } from '../inicio/pretemporada'
import Panel from '../mundo/Panel.vue'
import VariedadEstilos from './VariedadEstilos.vue'

/** El cartel de la temporada: una plaza por competidor, que se va llenando al fichar. */
const props = defineProps<{ clave: string }>()

const v = useJuego(() => {
  const L = temporada().leagues[props.clave]!
  const plazas: number = lgSize(props.clave)
  return {
    plazas,
    libres: Math.max(0, plazas - L.competitors.length),
    nomina: money(nominaDe(L)) as string,
    caja: isSandbox() ? '∞' : (money(empresa().money) as string),
    renovable: L.prevRoster.length > 0,
    fichados: L.competitors.map((id) => ({ quien: freestyler(id), cobra: dineroCorto(L.contracts[id] ?? 0) })),
  }
})
</script>

<template>
  <Panel titulo="Plantilla" :nota="`${v.fichados.length} de ${v.plazas}`">
    <template #lado>
      <span class="pl-cuentas"><span>Nómina <b>{{ v.nomina }}</b></span><span>Caja <b>{{ v.caja }}</b></span></span>
      <button v-if="v.renovable" class="btn small" @click="keepRoster(clave)">Renovar plantilla anterior</button>
      <button v-if="v.fichados.length" class="btn small danger" @click="releaseAll(clave)">Liberar todos</button>
    </template>
    <div class="pl-cartel" :style="{ '--plazas': v.plazas }">
      <button v-for="{ quien, cobra } in v.fichados" :key="quien.id" type="button" class="pl-plaza" :title="`Quitar a ${quien.name}. Fama ${quien.fama}, hype ${quien.hype == null ? '—' : Math.round(quien.hype)}, cobra ${cobra}`" @click="toggleSign(clave, quien.id)"><Retrato class="pl-foto" :de="quien" etiqueta="span" /><span class="pl-quien"><strong>{{ quien.name }}</strong><small>Nivel {{ quien.nivel }}</small></span><span class="pl-x" aria-hidden="true">×</span></button>
      <span v-for="n in v.libres" :key="n" class="pl-plaza libre">{{ v.fichados.length + n }}</span>
    </div>
    <VariedadEstilos :clave="clave" />
  </Panel>
</template>
