<script setup lang="ts">
import { fMatch, ldef } from '../../juego/datos/constantes.js'
import { isForeign } from '../../juego/datos/estilos.js'
import { contractCost } from '../../juego/economia/contratos.js'
import { pickReplace, uqCandidates } from '../../juego/eventos/unicos.js'
import { money } from '../../juego/nucleo/fechas.js'
import { dineroCorto } from '../../vue/dinero'
import { render } from '../../pantallas/nucleo/interfaz.js'
import type { Freestyler } from '../../tipos'
import { empresa, estado, freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import { Texto } from '../comunes/Texto'

/** Elegir quién ocupa la plaza de alguien que se ha bajado de la liga. */
const props = defineProps<{ clave: string; baja: string }>()

const MOSTRADOS = 60

const v = useJuego(() => {
  const texto: string = estado().ui.repQ ?? ''
  return {
    texto,
    titulo: `Sustituto para ${freestyler(props.baja)?.name ?? '—'} · ${ldef(props.clave)!.name}`,
    caja: money(empresa().money),
    lista: (uqCandidates(temporada(), props.clave) as Freestyler[])
      .filter((f) => fMatch(f, texto.toLowerCase()))
      .slice(0, MOSTRADOS)
      .map((f) => ({ f, hype: Math.round(f.hype ?? 0), cobra: dineroCorto(contractCost(f, props.clave)), viaja: !!isForeign(f, props.clave) })),
  }
})

function buscar(e: Event): void {
  estado().ui.repQ = (e.target as HTMLInputElement).value
  render()
}
</script>

<template>
  <h3>{{ v.titulo }}</h3>
  <p class="step-note" style="margin-bottom:8px">Ocupará su plaza en todos sus cruces. Caja: {{ v.caja }}</p>
  <input id="repQ" placeholder="Buscar por nombre o país" :value="v.texto" @input="buscar">
  <div class="pick-grid rep-grid">
    <div v-for="{ f, hype, cobra, viaja } in v.lista" :key="f.id" class="pick-item" @click="pickReplace(clave, baja, f.id)">
      <Avatar :de="f" :tam="32" :letra="15" />
      <div style="min-width:0;"><div class="pname">{{ f.name }}</div><EtiquetaEstilo :de="f" /><div class="pcountry">{{ f.country }}<template v-if="viaja">{{ ' ' }}<span class="tag-mini foreign"><Texto t="✈ viajes" /></span></template></div></div>
      <div class="pick-stats">Nivel <b>{{ f.nivel }}</b><br>Fama <b>{{ f.fama }}</b><br>Hype <b>{{ hype }}</b><br><span class="sal">{{ cobra }}</span></div>
    </div>
    <div v-if="!v.lista.length" class="step-note">Nadie coincide con la búsqueda.</div>
  </div>
</template>
