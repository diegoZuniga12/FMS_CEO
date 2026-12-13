<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { hypeColor } from '../../juego/nucleo/formato.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { computeStandings, nJ } from '../../juego/simulacion/ligas.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import type { Puesto, Temporada } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import Casillas from '../comunes/Casillas.vue'
import LogoLiga from '../comunes/LogoLiga.vue'

/** Las ligas nacionales como un acta: por dónde van, quién manda y cuándo vuelven. */
const props = defineProps<{ claves: string[] }>()

function fila(s: Temporada, clave: string) {
  const L = s.leagues[clave]!
  const [primero] = computeStandings(L) as Puesto[]
  const dia = L.finished ? null : L.dates[L.played]
  return {
    clave, nombre: ldef(clave)!.name as string, jugadas: L.played, total: nJ(clave) as number, acabada: L.finished,
    lider: primero?.pj ? { quien: freestyler(primero.id), pts: primero.pts } : null,
    hype: Math.round(L.hype), colorHype: hypeColor(L.hype) as string,
    proxima: L.finished ? 'Terminada' : dia == null ? '' : (fmtDay(s.year, dia) as string),
  }
}
const v = useJuego(() => { const s = temporada(); return { filas: props.claves.map((k) => fila(s, k)), titulo: s.phase === 'done' ? 'Campeón' : 'Líder' } })
const abrir = (clave: string): void => goto('league', { key: clave })
</script>

<template>
  <table class="acta">
    <thead><tr><th>Liga</th><th>Jornadas</th><th>{{ v.titulo }}</th><th class="der">Hype</th><th class="der">Próxima</th></tr></thead>
    <tbody>
      <tr v-for="f in v.filas" :key="f.clave" tabindex="0" @click="abrir(f.clave)" @keydown.enter="abrir(f.clave)">
        <td><span class="acta-liga"><LogoLiga :clave="f.clave" :tam="22" /><b>{{ f.nombre }}</b></span></td>
        <td><Casillas :hechas="f.jugadas" :total="f.total" que="jornadas jugadas" :sigue="!f.acabada" /></td>
        <td><span v-if="f.lider" class="acta-lider"><Avatar :de="f.lider.quien" :tam="22" /><span>{{ f.lider.quien.name }}</span><small>{{ f.lider.pts }} pts</small></span><span v-else class="acta-nada">Sin empezar</span></td>
        <td class="der"><b :style="{ color: f.colorHype }">{{ f.hype }}</b></td>
        <td class="der">{{ f.proxima }}</td>
      </tr>
    </tbody>
  </table>
</template>
