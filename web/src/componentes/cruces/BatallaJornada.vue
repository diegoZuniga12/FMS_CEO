<script setup lang="ts">
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { battlePTB, fmtViews, fpt, ptbOf } from '../../juego/simulacion/batallas-fms.js'
import type { Batalla } from '../../tipos'
import { freestyler, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import Enfrentamiento, { type Bando } from './Enfrentamiento.vue'

/** Una batalla de la liga: pendiente, aplazada o con su resultado. `cerrada`, si es de una temporada ya terminada. */
const props = defineProps<{ batalla: Batalla; cerrada?: boolean }>()

function bando(id: string | null, m: Batalla): Bando {
  const quien = id ? freestyler(id) : undefined
  return { quien, nombre: quien?.name ?? (m.ep && !id ? 'Extraplayer' : '—'), nota: quien && !m.result && !props.cerrada ? `Nivel ${quien.nivel}` : '' }
}

function pendiente(m: Batalla): string[] {
  if (props.cerrada) return ['No se disputó']
  if (!m.postponed) return []
  return ['Aplazada', ...(m.recupDay != null ? [`Recuperativa el ${fmtDay(temporada().year, m.recupDay)}`] : [])]
}

/** «Réplica» ya lo dice el ganador: aquí quedan los votos. */
const votos = (lb: string): string => lb.replace(/^Réplica( · )?/, '').replace(/^mano/, 'Mano')

function pie(m: Batalla): string[] {
  if (!m.result) return pendiente(m)
  return [votos(m.lb ?? ''), m.recup ? 'Recuperativa' : '', m.views ? `▶ ${fmtViews(m.views)}` : ''].filter(Boolean)
}

const v = useJuego(() => {
  const m = props.batalla
  const ptb = (props.cerrada ? battlePTB(m) : ptbOf(m)) as [number, number] | null
  return {
    a: bando(m.a, m),
    b: { ...bando(m.b, m), extra: !!m.ep && !!m.b },
    gana: !m.result ? null : m.result.winner === m.a ? 'a' as const : 'b' as const,
    replica: !!m.result?.tiebreak,
    marcador: ptb ? [fpt(ptb[0]), fpt(ptb[1])] as [string, string] : null,
    pie: pie(m),
  }
})
</script>

<template>
  <Enfrentamiento :a="v.a" :b="v.b" :gana="v.gana" :marcador="v.marcador" :replica="v.replica"><span v-for="x in v.pie" :key="x"><Texto :t="x" /></span></Enfrentamiento>
</template>
