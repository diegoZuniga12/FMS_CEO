<script setup lang="ts">
import { fMatch, nrm } from '../../juego/datos/constantes.js'
import { dbList } from '../../juego/nucleo/base-de-datos.js'
import { flagOf } from '../../juego/redes/textos.js'
import { JUDGES } from '../../juego/staff/jurados.js'
import { dbOpen } from '../../pantallas/base-de-datos.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { isPC, paginar, pcFit } from '../../pantallas/pc.js'
import { estado, useJuego } from '../../vue/juego'
import type { Competidor } from '../../tipos'
import Avatar from '../comunes/Avatar.vue'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import Paginador from '../comunes/Paginador.vue'
import { Texto } from '../comunes/Texto'
import CabeceraMenu from '../menu/CabeceraMenu.vue'
import PestanasBase from './PestanasBase.vue'

const PRIMEROS = 120 // en el móvil, la lista crece con «Ver más»

const porFama = (a: Competidor, b: Competidor): number =>
  Number(!!b.custom) - Number(!!a.custom) || b.fama - a.fama || b.nivel - a.nivel || a.name.localeCompare(b.name, 'es')

function filtrar(todos: Competidor[], filtro: string): Competidor[] {
  if (filtro === 'all') return todos
  if (filtro === 'mine') return todos.filter((f) => f.custom)
  if (filtro === 'edit') return todos.filter((f) => f.edited)
  return todos.filter((f) => f.country === filtro)
}

function paisesDe(todos: Competidor[]): string[] {
  const cuenta = new Map<string, number>()
  todos.forEach((f) => cuenta.set(f.country, (cuenta.get(f.country) ?? 0) + 1))
  return [...cuenta.keys()].sort((a, b) => cuenta.get(b)! - cuenta.get(a)!)
}

const v = useJuego(() => {
  const { ui } = estado()
  const texto: string = ui.dbQ || ''
  const filtro: string = ui.dbF || 'all'
  const todos = dbList() as Competidor[]
  const lista = filtrar(todos, filtro).filter((f) => fMatch(f, texto.toLowerCase())).sort(porFama)
  const { items, ...pag } = paginar('db', lista, pcFit(250, 78, window.innerHeight > 800 ? 285 : 262), `${texto.toLowerCase()}|${filtro}`)
  const visibles: Competidor[] = isPC() ? items : lista.slice(0, ui.dbN || PRIMEROS)
  const jurados = new Set(JUDGES.map((j) => nrm(j.name)))
  return {
    texto, filtro, pag,
    paises: paisesDe(todos),
    total: todos.length,
    propios: todos.filter((f) => f.custom).length,
    visibles: visibles.map((f) => ({ ...f, esJurado: jurados.has(nrm(f.name)) })),
    faltan: isPC() ? 0 : lista.length - visibles.length,
  }
})

function buscar(cambios: { dbQ?: string; dbF?: string }): void {
  Object.assign(estado().ui, cambios, { dbN: PRIMEROS })
  render()
}

function verMas(): void {
  const { ui } = estado()
  ui.dbN = (ui.dbN || PRIMEROS) + PRIMEROS
  render()
}
</script>

<template>
  <CabeceraMenu titulo="Competidores"><span class="top-spacer"></span><button class="btn primary" @click="dbOpen('new')"><Texto t="➕ Añadir" /></button></CabeceraMenu>
  <PestanasBase activa="fs" />
  <p class="step-note">Toda la base de datos de competidores. Los cambios se aplican a las <b>partidas nuevas</b>; los que añadas aparecen además en tus partidas. {{ v.total }} competidores · {{ v.propios }} añadidos por ti.</p>
  <div class="db-tools">
    <input id="dbQ" class="ex-q" placeholder="Buscar por nombre, país o estilo" :value="v.texto" @input="buscar({ dbQ: ($event.target as HTMLInputElement).value })">
    <select aria-label="Filtrar" :value="v.filtro" @change="buscar({ dbF: ($event.target as HTMLSelectElement).value })">
      <option value="all">Todos</option><option value="mine">Añadidos por ti</option><option value="edit">Editados</option>
      <option v-for="pais in v.paises" :key="pais" :value="pais">{{ pais }}</option>
    </select>
    <Paginador :pag="v.pag" />
  </div>
  <div class="pick-grid db-grid">
    <div v-for="f in v.visibles" :key="f.key" class="pick-item" @click="dbOpen(f.key)">
      <Avatar :de="f" :tam="36" :letra="16" />
      <div style="min-width:0;">
        <div class="pname">{{ f.name }}<template v-if="f.custom">{{ ' ' }}<span class="tag-mini">tuyo</span></template><template v-if="f.edited">{{ ' ' }}<span class="tag-mini dem good">editado</span></template><template v-if="f.esJurado">{{ ' ' }}<span class="tag-mini jd-tag"><Texto t="⚖️" /></span></template></div>
        <EtiquetaEstilo :de="f" />
        <div class="pcountry"><Texto :t="flagOf(f.country)" imagenes /> {{ f.country }}</div>
      </div>
      <div class="pick-stats">Nivel <b>{{ f.nivel }}</b><br>Fama <b>{{ f.fama }}</b></div>
    </div>
    <div v-if="!v.visibles.length" class="step-note">Nadie coincide con la búsqueda.</div>
  </div>
  <div v-if="v.faltan > 0" style="text-align:center;margin:12px 0"><button class="btn" @click="verMas">Ver más ({{ v.faltan }})</button></div>
</template>
