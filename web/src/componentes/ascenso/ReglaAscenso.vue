<script setup lang="ts">
import { ascOf, setAscMode, toggleVom } from '../../juego/competiciones/ascenso.js'
import { JORNADAS, WS_JORNADAS } from '../../juego/datos/constantes.js'
import { empresa, temporada, useJuego } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import { Texto } from '../comunes/Texto'
import Regla from '../inicio/Regla.vue'
import AyudaAscenso from './AyudaAscenso.vue'
import HerenciaAscenso from './HerenciaAscenso.vue'

const TEXTOS: Record<string, string> = {
  off: 'Solo descienden los dos últimos y eliges libremente a quién fichas.',
  rank: 'Los competidores de cada país que no están en su FMS suman puntos en las under y en Red Bull. El primero sube la temporada que viene.',
  under: `Cada liga nacional tiene un torneo de 8 aspirantes después de su última jornada (ponlo en el calendario como una J${JORNADAS + 1} / J${WS_JORNADAS + 1}). El campeón sube la temporada que viene.`,
}

const NOTA_VOM = 'El 8º de cada liga jugará un play off contra el 2º del ascenso en la J1 de la temporada que viene.'

const v = useJuego(() => {
  const { mode, vom } = ascOf(temporada()) as { mode: string; vom: boolean }
  const sinUnder = empresa().stars < 1
  return {
    mode, vom,
    modos: [
      { clave: 'off', nombre: 'Desactivado', bloqueado: false, titulo: undefined },
      { clave: 'rank', nombre: 'Ranking de ascenso', bloqueado: false, titulo: undefined },
      { clave: 'under', nombre: 'FMS Under', bloqueado: sinUnder, titulo: sinUnder ? 'Se desbloquea con 1 estrella' : 'Torneo de ascenso al final de cada liga' },
    ],
  }
})

const ayuda = (): void => abrirVentana(AyudaAscenso, {}, { clase: 'tutwide' })
</script>

<template>
  <Regla titulo="Ascenso" :nota="TEXTOS[v.mode]">
    <template #ayuda><button class="info-btn" aria-label="Cómo funciona el ascenso" @click="ayuda">i</button></template>
    <div class="mode-toggle" role="group" aria-label="Ascenso">
      <button v-for="m in v.modos" :key="m.clave" :class="['seg', { on: m.clave === v.mode, locked: m.bloqueado }]" :title="m.titulo" @click="setAscMode(m.clave)"><Texto :t="m.bloqueado ? `🔒 ${m.nombre}` : m.nombre" /></button>
    </div>
    <label v-if="v.mode !== 'off'" :class="['asc-vom', { on: v.vom }]" :title="NOTA_VOM"><input type="checkbox" :checked="v.vom" @change="toggleVom()"> <b><Texto t="⚔️ Vida o muerte" /></b></label>
    <HerenciaAscenso />
  </Regla>
</template>
