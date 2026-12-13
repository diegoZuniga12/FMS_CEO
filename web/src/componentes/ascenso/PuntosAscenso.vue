<script setup lang="ts">
import { ascGainRows } from '../../juego/competiciones/ascenso.js'
import { isRB, rbdef } from '../../juego/competiciones/red-bull.js'
import { ldef, RB_LOGO } from '../../juego/datos/constantes.js'
import { fname } from '../../juego/nucleo/estado.js'
import { flagOf } from '../../juego/redes/textos.js'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import type { TorneoRedBull, TorneoUnder } from '../../tipos'
import { freestyler, temporada } from '../../vue/juego'
import Avatar from '../comunes/Avatar.vue'
import { definicionUnder, logoUnder } from '../comunes/logo-under'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'
import { seguir } from '../shows/espectaculo'
import MarcaRq from './MarcaRq.vue'
import { showAscRanking } from './ventanas'

/** Tras una competición under o de Red Bull: puntos de ascenso que suma cada uno. */
const { clave, ev } = defineProps<{ clave: string; ev: TorneoUnder | TorneoRedBull }>()

const conPuntos = (n: number): string => n.toLocaleString('es-ES')

const rb = isRB(clave)
const nombre = rb ? (rbdef(clave) as { name: string }).name : definicionUnder(clave).name
const logo = rb ? RB_LOGO : logoUnder(clave)
const batallas = 'battles' in ev ? ev.battles : undefined
const numero = 'n' in ev && ev.n ? ` #${ev.n}` : ''
const campeones = new Set(batallas ? batallas.map((m) => m.result!.winner) : [ev.champion])

const totales = (temporada() as { ascPts?: Record<string, number> }).ascPts ?? {}
const filas = (ascGainRows(temporada(), ev) as { id: string; pts: number; k: string }[]).map(({ id, pts, k }) => ({
  id, liga: k, quien: freestyler(id), campeon: campeones.has(id), gana: `+${conPuntos(pts)}`, resumen: `${ldef(k)!.short} · total ${conPuntos(totales[id] ?? 0)}`, pts,
}))
const repartidos = conPuntos(filas.reduce((suma, f) => suma + f.pts, 0))

function verRanking(): void {
  closeModal()
  showAscRanking(filas[0]?.liga)
}
</script>

<template>
  <h3 class="ag-title"><img v-if="logo" class="un-logo" :src="logo" alt=""><span><Texto :t="`${nombre}${numero} · ⬆️ Ascenso`" /></span></h3>
  <div v-if="!batallas" class="ag-champ"><Texto t="👑" /> <b>{{ fname(ev.champion) }}</b> gana la {{ nombre }}{{ ev.runnerUp ? ` ante ${fname(ev.runnerUp)}` : '' }}</div>
  <template v-if="filas.length">
    <div class="ag-list">
      <div v-for="(f, i) in filas" :key="f.id" :class="['ag-row', { champ: f.campeon }]">
        <span class="ag-pos">{{ i + 1 }}</span><Avatar :de="f.quien" :tam="28" />
        <span class="ag-who"><b>{{ f.quien.name }}<MarcaRq :id="f.id" /><template v-if="f.campeon">{{ ' ' }}<span class="ag-crown" title="Campeón"><Texto t="👑" /></span></template></b><small><span><Texto :t="flagOf(f.quien.country)" imagenes /> cuenta para </span><LogoLiga :clave="f.liga" :tam="14" /> {{ f.resumen }}</small></span>
        <span class="ag-pts">{{ f.gana }}</span>
      </div>
    </div>
    <div class="ag-sum"><span>Puntos repartidos</span><b>+{{ repartidos }}</b></div>
  </template>
  <p v-else class="step-note">Nadie de esta competición suma para el ascenso de tus FMS (o ya compiten en ellas).</p>
  <div class="modal-actions"><button class="btn" @click="verRanking">Ver ranking</button><button class="btn primary" @click="seguir">Seguir</button></div>
</template>
