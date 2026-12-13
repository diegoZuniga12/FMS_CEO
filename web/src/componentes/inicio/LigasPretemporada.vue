<script setup lang="ts">
import { INTL, LEAGUES, ldef, maxLeagues, natKeys, WS } from '../../juego/datos/constantes.js'
import { lgSize } from '../../juego/simulacion/ligas.js'
import { toggleIntl, toggleLeague } from '../../juego/simulacion/pretemporada.js'
import { repeatStaff } from '../../juego/staff/repetir.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import type { Temporada } from '../../tipos'
import { dineroCorto } from '../../vue/dinero'
import { empresa, estado, temporada, useJuego } from '../../vue/juego'
import Casillas from '../comunes/Casillas.vue'
import { colorDe } from '../comunes/color-liga'
import LogoLiga from '../comunes/LogoLiga.vue'
import { Texto } from '../comunes/Texto'
import Panel from '../mundo/Panel.vue'
import AvisoPatrocinios from './AvisoPatrocinios.vue'
import { nominaDe } from './pretemporada'
import SedeInternacional from './SedeInternacional.vue'

/** Qué ligas organizas este año y cómo va la plantilla de cada una. */
const LIGAS_PARA_INTERNACIONAL = 4
const ESTRELLAS_PARA_WS = 5

function fila(s: Temporada, clave: string) {
  const L = s.leagues[clave]!
  const plazas: number = lgSize(clave, s)
  return { clave, nombre: ldef(clave)!.name as string, color: colorDe(clave), hay: L.competitors.length, plazas, completa: L.competitors.length === plazas, nomina: dineroCorto(nominaDe(L)) }
}

const v = useJuego(() => {
  const s = temporada()
  const { stars } = empresa()
  const nacionales = natKeys(s) as string[]
  const limite: number = maxLeagues(stars)
  const llenas = nacionales.length >= limite
  return {
    limite, llenas,
    cuantas: nacionales.length,
    hayAnterior: estado().seasons.length > 1,
    activas: LEAGUES.filter((l) => nacionales.includes(l.key)).map((l) => fila(s, l.key)),
    libres: LEAGUES.filter((l) => !nacionales.includes(l.key)).map((l) => ({ clave: l.key, nombre: l.name.replace('FMS ', '') })),
    porLlegar: llenas ? (limite < 6 ? 'Se abren más plazas al subir de estrellas' : 'Tienes el máximo de ligas') : `Puedes sumar ${limite - nacionales.length} más`,
    ws: s.activeKeys.includes(WS.key) ? fila(s, WS.key) : null,
    estrellas: stars,
    intl: s.intlEnabled,
  }
})
const fichar = (clave: string): void => goto('league', { key: clave })
</script>

<template>
  <Panel titulo="Tus ligas y plantillas" :nota="`${v.cuantas} de ${v.limite} ${v.limite === 1 ? 'liga' : 'ligas'}`">
    <template #lado><AvisoPatrocinios /><button v-if="v.hayAnterior" class="btn small" @click="repeatStaff()"><Texto t="🔁 Repetir staff" /></button></template>

    <p v-if="!v.activas.length" class="step-note pre-aviso">Elige abajo tu primera liga para empezar a fichar.</p>
    <div v-for="l in v.activas" :key="l.clave" class="pre-liga" :style="l.color">
      <LogoLiga :clave="l.clave" :tam="30" />
      <div class="pre-nombre"><strong>{{ l.nombre }}</strong><small>Nómina {{ l.nomina }}</small></div>
      <div class="pre-plazas"><Casillas :hechas="l.hay" :total="l.plazas" que="fichados" /><small>{{ l.completa ? 'Plantilla completa' : `Faltan ${l.plazas - l.hay}` }}</small></div>
      <button :class="['btn small', { primary: !l.completa }]" @click="fichar(l.clave)">{{ l.completa ? 'Ver plantilla' : 'Fichar' }}</button>
      <button class="pre-quitar" :title="`No organizar ${l.nombre} este año`" :aria-label="`No organizar ${l.nombre} este año`" @click="toggleLeague(l.clave)">×</button>
    </div>

    <div class="pre-libres">
      <h3 class="pre-sub">Otras ligas</h3>
      <button v-for="l in v.libres" :key="l.clave" type="button" :class="{ cerrada: v.llenas }" :aria-disabled="v.llenas || undefined" :title="v.llenas ? v.porLlegar : `Organizar FMS ${l.nombre}`" @click="toggleLeague(l.clave)"><LogoLiga :clave="l.clave" :tam="22" />{{ l.nombre }}<span v-if="!v.llenas" aria-hidden="true">+</span></button>
      <small>{{ v.porLlegar }}</small>
    </div>

    <div class="pre-cima" title="No ocupan plaza de liga">
      <div :class="['pre-elite', { activa: v.ws }]" :style="colorDe(WS.key)">
        <LogoLiga :clave="WS.key" :tam="34" />
        <div class="pre-nombre"><strong>{{ WS.name }}</strong>
          <Casillas v-if="v.ws" :hechas="v.ws.hay" :total="v.ws.plazas" que="fichados" /><template v-else><Casillas :hechas="v.estrellas" :total="ESTRELLAS_PARA_WS" que="estrellas" :sigue="false" /><small>Pide {{ ESTRELLAS_PARA_WS }} estrellas</small></template>
        </div>
        <template v-if="v.ws"><button :class="['btn small', { primary: !v.ws.completa }]" @click="fichar(WS.key)">{{ v.ws.completa ? 'Ver' : 'Fichar' }}</button><button class="pre-quitar" title="No organizarla este año" aria-label="No organizar la World Series este año" @click="toggleLeague(WS.key)">×</button></template>
        <button v-else-if="v.estrellas >= ESTRELLAS_PARA_WS" class="btn small" @click="toggleLeague(WS.key)">Organizar</button>
      </div>
      <div :class="['pre-elite', { activa: v.intl }]" :style="colorDe(INTL.key)">
        <LogoLiga :clave="INTL.key" :tam="34" />
        <div class="pre-nombre"><strong>{{ INTL.name }}</strong>
          <SedeInternacional v-if="v.intl" corta /><template v-else><Casillas :hechas="Math.min(v.cuantas, LIGAS_PARA_INTERNACIONAL)" :total="LIGAS_PARA_INTERNACIONAL" que="ligas" :sigue="false" /><small>Pide {{ LIGAS_PARA_INTERNACIONAL }} ligas</small></template>
        </div>
        <button v-if="v.intl" class="pre-quitar" title="No organizarlo este año" aria-label="No organizar el Internacional este año" @click="toggleIntl()">×</button>
        <button v-else-if="v.cuantas >= LIGAS_PARA_INTERNACIONAL" class="btn small" @click="toggleIntl()">Organizar</button>
      </div>
    </div>
  </Panel>
</template>
