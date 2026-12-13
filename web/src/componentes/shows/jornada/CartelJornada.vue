<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Batalla, Freestyler } from '../../../tipos'
import { useEspera } from '../../../vue/espera'
import { freestyler, temporada } from '../../../vue/juego'
import Retrato from '../../comunes/Retrato.vue'
import { Texto } from '../../comunes/Texto'
import { ritmo } from '../espectaculo'
import { sorpresas as sorpresasDe, type Combate } from './datos'
import Escenario from './Escenario.vue'

/** Las batallas de la jornada, que van apareciendo una a una. */
const props = defineProps<{ clave: string; j: number; combates: Combate[]; sorpresas: boolean }>()
const emit = defineEmits<{ fin: [] }>()

const OCULTO = 'display:inline-flex;align-items:center;justify-content:center;font-weight:900;background:#2a2a33'

const ocultos = props.sorpresas && props.j === 0 ? sorpresasDe(temporada().leagues[props.clave]!) : new Set<string>()
const lado = (m: Batalla, id: string): Freestyler | null => (!m.po && ocultos.has(id) ? null : freestyler(id))

const carteles = props.combates.map(({ m, hype }) => ({ a: lado(m, m.a), b: lado(m, m.b!), vidaOMuerte: m.po, exhibicion: m.ex, hype: Math.round(hype) }))

const { esperar } = useEspera()
const vistos = ref(0)

onMounted(async () => {
  for (const i of carteles.keys()) {
    await esperar(950 * ritmo())
    vistos.value = i + 1
  }
  await esperar(2200 * ritmo())
  emit('fin')
})
</script>

<template>
  <Escenario>
    <div class="fm-lineup">
      <div class="fm-lineup-t">Cartel de la jornada <small>de menos a más nivel</small></div>
      <div v-for="(c, i) in carteles" :key="i" :class="['fm-card', { in: i < vistos }]">
        <span class="fm-n">{{ i + 1 }}</span>
        <Retrato v-if="c.a" etiqueta="span" class="fm-face" :de="c.a" /><span v-else class="fm-face" :style="OCULTO">?</span><span class="fm-cn">{{ c.a?.name ?? 'Ganador del V/M' }}</span>
        <span class="fm-cvs">VS</span>
        <span class="fm-cn r">{{ c.b?.name ?? 'Ganador del V/M' }}</span><Retrato v-if="c.b" etiqueta="span" class="fm-face" :de="c.b" /><span v-else class="fm-face" :style="OCULTO">?</span>
        <span class="fm-hs"><template v-if="c.vidaOMuerte"><b class="fm-ex po">VIDA O MUERTE</b>{{ ' ' }}</template><template v-else-if="c.exhibicion"><b class="fm-ex">EXHIBICIÓN</b>{{ ' ' }}</template><Texto :t="`🔥 ${c.hype}`" /></span>
      </div>
    </div>
  </Escenario>
</template>
