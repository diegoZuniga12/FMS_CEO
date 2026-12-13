<script setup lang="ts">
import { fMatch, ldef } from '../../juego/datos/constantes.js'
import { salaryOf } from '../../juego/datos/estilos.js'
import { dineroCorto } from '../../vue/dinero'
import { signedLeagueOf } from '../../juego/simulacion/pretemporada.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { paginar } from '../../pantallas/pc.js'
import type { Freestyler } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import Paginador from '../comunes/Paginador.vue'
import { tarjetasPorPagina } from './medidas'
import TarjetaFreestyler from './TarjetaFreestyler.vue'

type Comparar = (a: Freestyler, b: Freestyler) => number
const porNivel: Comparar = (a, b) => b.nivel - a.nivel
const ORDENES: Record<string, Comparar> = {
  nivel: porNivel,
  fama: (a, b) => b.fama - a.fama,
  hype: (a, b) => (b.hype || 0) - (a.hype || 0),
  salario: (a, b) => salaryOf(b) - salaryOf(a),
}

const ALTO_OCUPADO = 185

function ligaDe(id: string) {
  const clave = signedLeagueOf(temporada(), id) as string | null
  const def = clave ? ldef(clave) : undefined
  return def && { siglas: def.short, color: `background:${def.badge};color:${def.fg}` }
}

const v = useJuego(() => {
  const { ui, freestylers } = estado()
  const texto: string = ui.fq || ''
  const pais: string = ui.fc || ''
  const orden: string = ui.fs || 'nivel'
  const lista = freestylers
    .filter((f) => (!texto || fMatch(f, texto)) && (!pais || f.country === pais))
    .sort(ORDENES[orden] ?? porNivel)
  const { items, ...pag } = paginar('fl', lista, tarjetasPorPagina(ALTO_OCUPADO), [texto, pais, orden].join('|'))
  return {
    texto, pais, orden, pag,
    total: freestylers.length,
    paises: [...new Set(freestylers.map((f) => f.country))].sort(),
    tarjetas: (items as Freestyler[]).map((f) => ({ id: f.id, liga: ligaDe(f.id), salario: dineroCorto(salaryOf(f)) })),
  }
})

/** Guarda un filtro en state.ui: fq (texto), fc (país) o fs (orden). */
function filtrar(clave: 'fq' | 'fc' | 'fs', e: Event): void {
  estado().ui[clave] = (e.target as HTMLInputElement | HTMLSelectElement).value
  render()
}
</script>

<template>
  <div class="detail-head"><h1>Freestylers</h1><span class="tag" style="font-family:var(--font-cond);color:var(--gray)">{{ v.total }}</span></div>
  <div class="fl-toolbar">
    <input id="fq" placeholder="Buscar" :value="v.texto" @input="filtrar('fq', $event)">
    <select aria-label="País" :value="v.pais" @change="filtrar('fc', $event)"><option value="">Todos los países</option><option v-for="p in v.paises" :key="p">{{ p }}</option></select>
    <select aria-label="Ordenar" :value="v.orden" @change="filtrar('fs', $event)"><option v-for="(_, o) in ORDENES" :key="o" :value="o">Por {{ o }}</option></select>
    <Paginador :pag="v.pag" />
  </div>
  <div class="fl-grid">
    <TarjetaFreestyler v-for="t in v.tarjetas" :id="t.id" :key="t.id">
      <template v-if="t.liga">{{ ' ' }}<span class="tag-mini" :style="t.liga.color">{{ t.liga.siglas }}</span></template>
      <template #numeros>{{ t.salario }}</template>
    </TarjetaFreestyler>
  </div>
</template>
