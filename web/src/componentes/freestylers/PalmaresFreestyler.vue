<script setup lang="ts">
import { RB_PLZ } from '../../juego/competiciones/red-bull.js'
import { MFU } from '../../juego/competiciones/under.js'
import { compChampions, mvpCountOf, palmaresComps } from '../../juego/simulacion/titulos.js'
import type { Competicion } from '../../tipos'
import { useJuego } from '../../vue/juego'
import LogoCompeticion from '../comunes/LogoCompeticion.vue'
import Panel from '../mundo/Panel.vue'
import { Texto } from '../comunes/Texto'

/** Los títulos que ha ganado en la partida. */
const props = defineProps<{ id: string }>()

const GRANDES = ['intl', 'rbi']
const plural = (n: number, palabra: string): string => `${n} ${palabra}${n === 1 ? '' : 's'}`

function aniosDe(comp: Competicion): number[] {
  const campeones = compChampions(comp) as { id: string; year: number }[]
  return campeones.filter((c) => c.id === props.id).map((c) => c.year).sort((a, b) => a - b)
}

const v = useJuego(() => {
  const competiciones: Competicion[] = [
    ...(palmaresComps() as Competicion[]),
    { key: RB_PLZ.key, name: RB_PLZ.name, kind: 'rb' },
    { key: MFU.key, name: MFU.name, kind: 'under' },
  ]
  const ganadas = competiciones
    .map((de) => ({ de, grande: GRANDES.includes(de.kind), anios: aniosDe(de) }))
    .filter((c) => c.anios.length)
  const titulos = plural(ganadas.reduce((n, c) => n + c.anios.length, 0), 'título')
  const mvps = mvpCountOf(props.id) as number
  return { ganadas, resumen: mvps ? `${titulos} · ⭐ ${plural(mvps, 'MVP')}` : titulos }
})
</script>

<template>
  <Panel titulo="Palmarés">
    <template #lado><b class="fs-pal-n"><Texto :t="v.resumen" /></b></template>
    <div v-if="v.ganadas.length" class="fs-pal-grid">
      <div v-for="c in v.ganadas" :key="c.de.key" :class="['fs-pal-item', { big: c.grande }]" :title="c.de.name">
        <div class="fs-pal-logo"><LogoCompeticion :de="c.de" :tam="46" /><span v-if="c.anios.length > 1" class="fs-pal-x">×{{ c.anios.length }}</span></div>
        <div class="fs-pal-name">{{ c.de.name }}</div><div class="fs-pal-ys">{{ c.anios.join(' · ') }}</div>
      </div>
    </div>
    <div v-else class="step-note" style="margin:4px 0 0">Todavía sin títulos en tu partida.</div>
  </Panel>
</template>
