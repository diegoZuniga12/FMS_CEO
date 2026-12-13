<script setup lang="ts">
import { money } from '../../../juego/nucleo/fechas.js'
import { VIEW_RATE } from '../../../juego/simulacion/batallas-fms.js'
import { djVal } from '../../../juego/staff/djs.js'

const props = defineProps<{ clave: string; total: number; visible: boolean; conDinero?: boolean }>()

const dinero: string = money(Math.round(props.total * VIEW_RATE * (1 + djVal(props.clave, 'ytmoney'))))
</script>

<template>
  <div class="fm-sum-foot"><template v-if="visible">Total: <b>{{ total.toLocaleString('es-ES') }}</b> visitas<template v-if="conDinero"> · <b class="pos-v">{{ dinero }}</b> en YouTube</template></template></div>
</template>
