<script setup lang="ts">
import { isWS, ldef } from '../../juego/datos/constantes.js'
import { FOREIGN_MULT, isForeign } from '../../juego/datos/estilos.js'
import { contractCost } from '../../juego/economia/contratos.js'
import { isBanned } from '../../juego/eventos/unicos.js'
import { dineroCorto } from '../../vue/dinero'
import { commDislike } from '../../juego/redes/comentarios.js'
import { flagOf } from '../../juego/redes/textos.js'
import { rbIntChampId } from '../../juego/simulacion/estadisticas.js'
import { signedLeagueOf, toggleSign } from '../../juego/simulacion/pretemporada.js'
import { djVal, isBlocked } from '../../juego/staff/djs.js'
import { isJudgeId, judgeKeyOf } from '../../juego/staff/jurados.js'
import type { Freestyler, Liga } from '../../tipos'
import { empresa, freestyler, temporada, useJuego } from '../../vue/juego'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ clave: string; id: string }>()

const viajes = `Extranjero: +${Math.round((FOREIGN_MULT - 1) * 100)}% por viajes`

/** Si no se le puede fichar, el porqué en pocas palabras. */
function impedimento(x: { otra: string | null; jurado: string | null; enfadado: boolean; bajada: string | null; caro: boolean }): string | null {
  if (x.otra) return `Ya está en ${x.otra}`
  if (x.jurado) return `Es jurado en ${x.jurado}`
  if (x.enfadado) return '😠 Está enfadado contigo'
  return x.bajada ?? (x.caro ? 'No te llega el dinero' : null)
}

/** Lo que dice la comunidad de él esta temporada. */
function opinion(f: Freestyler, year: number): { bien: boolean; texto: string } | null {
  if (f.demand?.year === year ? !f.demand.good : commDislike(f)) return { bien: false, texto: '👎 No lo quieren' }
  return f.demand?.year === year ? { bien: true, texto: '🔥 Lo piden' } : null
}

/** Descendió la temporada pasada: no puede estar, salvo con el DJ que permite volver. */
function descenso(f: Freestyler, L: Liga, fichado: boolean, year: number): { vuelve: boolean; texto: string } | null {
  if (!L.blocked.includes(f.id)) return null
  if (isBlocked(L, f.id)) return { vuelve: false, texto: `Descendió, vuelve en ${year + 1}` }
  const fuerza: number = djVal(props.clave, 'verse')
  const extra = fichado ? '' : ` (+${Math.round(20 * fuerza)} hype, +${Math.round(6 * fuerza)} fama)`
  return { vuelve: true, texto: `🎧 Vuelve con Dj Verse${extra}` }
}

const v = useJuego(() => {
  const s = temporada()
  const L = s.leagues[props.clave]!
  const f = freestyler(props.id)
  const fichado = L.competitors.includes(f.id)
  const otraLiga = fichado || isWS(props.clave) ? null : signedLeagueOf(s, f.id)
  const esJurado: boolean = !fichado && isJudgeId(s, f.id)
  const enfadado = !fichado && isBanned(f)
  const salario: number = fichado ? L.contracts[f.id]! : contractCost(f, props.clave)
  const bajada = descenso(f, L, fichado, s.year)
  const ligaDe = (clave: string): string => (ldef(clave)!.name as string).replace('FMS ', '')
  return {
    f, fichado,
    bandera: flagOf(f.country) as string,
    impide: impedimento({
      otra: otraLiga ? ligaDe(otraLiga) : null,
      jurado: esJurado ? ligaDe(judgeKeyOf(s, f.name)!) : null,
      enfadado,
      bajada: bajada && !bajada.vuelve ? bajada.texto : null,
      caro: !fichado && salario > empresa().money,
    }),
    campeonRB: rbIntChampId() === f.id,
    opinion: opinion(f, s.year),
    extranjero: isForeign(f, props.clave),
    vuelve: bajada?.vuelve ? bajada.texto : null,
    cifras: [['Nivel', f.nivel], ['Fama', f.fama], ['Hype', f.hype == null ? '—' : Math.round(f.hype)]] as [string, number | string][],
    salario: dineroCorto(salario),
  }
})
</script>

<template>
  <button type="button" :class="['cand', { fichado: v.fichado, no: v.impide }]" :aria-pressed="v.fichado" :aria-disabled="!!v.impide || undefined" @click="toggleSign(clave, id)">
    <span class="cand-arriba">
      <Retrato class="cand-foto" :de="v.f" etiqueta="span" />
      <span class="cand-avisos"><span v-if="v.campeonRB" class="oro" title="Campeón de la Red Bull Internacional"><Texto t="🏆 RB" /></span><span v-if="v.opinion" :class="v.opinion.bien ? 'bien' : 'mal'"><Texto :t="v.opinion.texto" /></span><span v-if="v.extranjero" :title="viajes"><Texto t="✈ Viaja" /></span></span>
      <span v-if="v.impide" class="cand-impide"><Texto :t="v.impide" /></span><span v-else-if="v.fichado" class="cand-ok">Fichado</span>
      <span class="cand-nombre"><strong>{{ v.f.name }}</strong><span><Texto :t="v.bandera" imagenes /><EtiquetaEstilo :de="v.f" /></span></span>
    </span>
    <span class="cand-cifras"><span v-for="[t, n] in v.cifras" :key="t"><small>{{ t }}</small><b>{{ n }}</b></span></span>
    <span class="cand-precio" :title="v.vuelve ?? undefined"><Texto v-if="v.vuelve" t="🎧" /> {{ v.salario }}</span>
  </button>
</template>
