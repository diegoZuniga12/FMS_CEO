<script setup lang="ts">
import { LEAGUES, ldef, WS } from '../../juego/datos/constantes.js'
import { flagOf } from '../../juego/redes/textos.js'
import { fpt } from '../../juego/simulacion/batallas-fms.js'
import { allMVPs, rankingMvps } from '../../juego/simulacion/titulos.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { paginar } from '../../pantallas/pc.js'
import { estado, freestyler, useJuego } from '../../vue/juego'
import { filas } from '../../vue/mundo'
import Avatar from '../comunes/Avatar.vue'
import BotonLiga from '../comunes/BotonLiga.vue'
import LogoLiga from '../comunes/LogoLiga.vue'
import Paginador from '../comunes/Paginador.vue'
import Panel from '../mundo/Panel.vue'
import { Texto } from '../comunes/Texto'
import { showFreestyler } from '../freestylers/ficha'

/** MVP de una jornada. */
interface Mvp { id: string; pts: number; key: string; year: number; j: number }
interface FilaRanking { id: string; pos: number; n: number; pts: number; best: Mvp; keys: Record<string, number> }

const TODAS = 'all'
const ALTO_FILA = 44, ALTO_OCUPADO = 250, FILAS_MINIMAS = 6

// las ligas en su orden de siempre y la World Series al final
const orden = (clave: string): number => (clave === WS.key ? LEAGUES.length : LEAGUES.findIndex((d) => d.key === clave))
const aMedios = (pts: number): number => Math.round(pts * 2) / 2
const aDecimas = (pts: number): number => Math.round(pts * 10) / 10
const siglas = (clave: string): string => ldef(clave)!.short

function fila({ id, pos, n, pts, best, keys }: FilaRanking) {
  const quien = freestyler(id)
  return {
    id, pos, n, quien,
    bandera: flagOf(quien.country),
    puntos: fpt(aMedios(pts)),
    media: fpt(aDecimas(pts / n)),
    mejor: `${fpt(best.pts)} · ${siglas(best.key)} ${best.year} J${best.j + 1}`,
    ligas: Object.entries(keys).map(([clave, veces]) => ({ clave, veces, nombre: ldef(clave)!.name })),
  }
}

const v = useJuego(() => {
  const todos = allMVPs() as Mvp[]
  const ligas = [...new Set(todos.map((m) => m.key))].sort((a, b) => orden(a) - orden(b))
  const elegida: string = ligas.includes(estado().ui.mvpKey) ? estado().ui.mvpKey : TODAS
  const lista = elegida === TODAS ? todos : todos.filter((m) => m.key === elegida)
  const ranking = rankingMvps(lista) as FilaRanking[]
  const { items, ...pag } = paginar('mvps', ranking, filas(ALTO_FILA, ALTO_OCUPADO, FILAS_MINIMAS), elegida)
  const record = [...lista].sort((a, b) => b.pts - a.pts)[0]
  return {
    ligas, elegida,
    jornadas: `${lista.length} jornada${lista.length === 1 ? '' : 's'} con MVP`,
    record: record && { quien: freestyler(record.id).name, detalle: `${fpt(record.pts)} (${siglas(record.key)} ${record.year}, J${record.j + 1})` },
    pag,
    filas: (items as FilaRanking[]).map(fila),
  }
})

function elegir(clave: string): void {
  estado().ui.mvpKey = clave
  render()
}
</script>

<template>
  <div class="detail-head"><h1>Ranking de MVPs</h1></div>
  <p class="step-note">Todos los MVPs de jornada desde tu primera temporada. {{ v.jornadas }}<template v-if="v.record"> · Récord de puntos: <b>{{ v.record.quien }}</b> con {{ v.record.detalle }}</template></p>
  <div v-if="v.ligas.length" class="hs-tabs">
    <button :class="['hs-tab', { on: v.elegida === TODAS }]" @click="elegir(TODAS)"><Texto t="⭐" /> <span>Todas</span></button>
    <BotonLiga v-for="k in v.ligas" :key="k" :clave="k" :elegida="v.elegida === k" @click="elegir(k)" />
  </div>
  <Panel v-if="v.pag.total" titulo="Ranking">
    <template #lado><Paginador :pag="v.pag" /></template>
    <div style="overflow-x:auto;">
      <table class="standings mvp-rank">
        <thead><tr><th>#</th><th>Freestyler</th><th class="num">MVPs</th><th class="num">Puntos</th><th class="num">Media</th><th>Mejor jornada</th><th>Ligas</th></tr></thead>
        <tbody>
          <tr v-for="f in v.filas" :key="f.id" :class="{ q: f.pos === 1 }">
            <td class="pos">{{ f.pos }}</td>
            <td><span style="display:inline-flex;align-items:center;gap:8px;cursor:pointer" @click="showFreestyler(f.id)"><Avatar :de="f.quien" :tam="26" /> {{ f.quien.name }} <small class="step-note"><Texto :t="f.bandera" imagenes /></small></span></td>
            <td class="pts num"><Texto :t="`⭐ ${f.n}`" /></td><td class="num">{{ f.puntos }}</td><td class="num">{{ f.media }}</td>
            <td><small>{{ f.mejor }}</small></td>
            <td><span class="mvp-lg"><span v-for="l in f.ligas" :key="l.clave" :title="l.nombre"><LogoLiga :clave="l.clave" :tam="18" /><small v-if="l.veces > 1">×{{ l.veces }}</small></span></span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </Panel>
  <div v-else class="empty-state"><span class="big">Todavía no hay MVPs</span>Cuando se juegue la primera jornada de tus ligas aparecerán aquí.</div>
</template>
