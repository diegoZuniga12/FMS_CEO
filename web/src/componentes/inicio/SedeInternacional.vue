<script setup lang="ts">
import { fmsSedeBlocked, SEDES, setIntlSede } from '../../juego/competiciones/red-bull.js'
import { INTL } from '../../juego/datos/constantes.js'
import { temporada, useJuego } from '../../vue/juego'
import { usePocoAlto } from './pretemporada'

const NOTA = 'Los locales ganan algo de nivel en sus batallas. Una sede no puede repetirse hasta pasadas 2 temporadas.'

/** `corta`: solo el desplegable, para cuando va dentro de otra pieza. */
defineProps<{ corta?: boolean }>()

const pocoAlto = usePocoAlto()

const sedes = useJuego(() => {
  const recientes: string[] = fmsSedeBlocked()
  const elegida = temporada().intl.sede
  return SEDES.map((pais) => ({ pais, elegida: pais === elegida, reciente: recientes.includes(pais) }))
})
</script>

<template>
  <label v-if="corta" :title="NOTA">Sede <select @change="setIntlSede(($event.target as HTMLSelectElement).value)"><option v-if="!sedes.some((s) => s.elegida)" selected disabled value="">Elegir</option><option v-for="s in sedes" :key="s.pais" :value="s.pais" :selected="s.elegida" :disabled="s.reciente && !s.elegida">{{ s.pais }}{{ s.reciente ? ' (reciente)' : '' }}</option></select></label>
  <div v-else class="sede-picker">
    <span class="field-label" :title="NOTA">Sede del {{ INTL.name }}</span>
    <div class="sede-row"><button v-for="s in sedes" :key="s.pais" :class="['seg', { on: s.elegida, locked: s.reciente }]" :aria-disabled="s.reciente || undefined" :title="s.reciente ? 'Sede reciente' : undefined" :aria-pressed="s.elegida" @click="setIntlSede(s.pais)">{{ s.pais }}</button></div>
    <p v-if="!pocoAlto" class="step-note">{{ NOTA }}</p>
  </div>
</template>
