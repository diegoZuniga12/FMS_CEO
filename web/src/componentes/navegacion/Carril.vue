<script setup lang="ts">
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { fmtDay } from '../../juego/nucleo/fechas.js'
import { isSandbox } from '../../juego/nucleo/partida.js'
import { dineroCorto } from '../../vue/dinero'
import { trazos } from '../../iconos/trozos'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import type { Temporada } from '../../tipos'
import { empresa, estado, temporada, useJuego } from '../../vue/juego'
import { openSettings } from '../ajustes/ventanas'
import { animatedAdvance } from '../shows/avance/avance'
import { escribirFecha, proximasFechas } from './proxima-fecha'
import { gruposDe, seccionDe } from './secciones'

/** Navegación de PC: todo el alto de la ventana queda para la pantalla. Abajo, lo que hace avanzar la partida. */
const logo = (EXTRA_IMG as Record<string, string>).gamelogo

function hoy(s: Temporada): string {
  if (s.phase === 'pre') return `Pretemporada ${s.year}`
  return s.phase === 'done' ? `${s.year}, terminada` : `${fmtDay(s.year, s.day)} ${s.year}`
}

const v = useJuego(() => {
  const s = temporada()
  const { money } = empresa()
  const [f] = s.phase === 'live' ? proximasFechas(s, 1) : []
  const proxima = f ? escribirFecha(f, s) : null
  return {
    activa: seccionDe(estado().view.name),
    grupos: gruposDe(s),
    hoy: hoy(s),
    dinero: isSandbox() ? '∞' : dineroCorto(money),
    enNegativo: money < 0,
    jugando: s.phase === 'live',
    proxima: proxima ? [proxima.dia, proxima.nombre, proxima.detalle].filter(Boolean).join(' · ') : 'Final del año',
  }
})
</script>

<template>
  <div class="carril">
    <button type="button" class="carril-marca" title="Ir a Inicio" @click="goto('dashboard')"><img v-if="logo" :src="logo" alt=""><span>FMS <b>CEO</b></span></button>
    <nav aria-label="Secciones">
      <div v-for="g in v.grupos" :key="g.titulo" class="carril-grupo">
        <p>{{ g.titulo }}</p>
        <button v-for="x in g.secciones" :key="x.clave" type="button" :class="['carril-ir', { on: x.clave === v.activa }]" :aria-current="x.clave === v.activa ? 'page' : undefined" :title="x.nombre" @click="goto(x.clave)">
          <svg :viewBox="trazos([x.icono]).caja" aria-hidden="true"><path v-for="d in trazos([x.icono]).trazos" :key="d" :d="d" /></svg><span>{{ x.nombre }}</span>
        </button>
      </div>
    </nav>
    <div class="carril-pie">
      <div class="carril-hoy"><span>{{ v.hoy }}</span><b :class="{ neg: v.enNegativo }" title="En caja">{{ v.dinero }}</b></div>
      <button v-if="v.jugando" type="button" class="btn primary carril-seguir" :title="`Próxima fecha: ${v.proxima}`" @click="animatedAdvance('event')"><b>Próxima fecha</b><small>{{ v.proxima }}</small></button>
      <button type="button" class="carril-ajustes" title="Ajustes" @click="openSettings()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.14 12.94a7.07 7.07 0 0 0 .05-.94 7.07 7.07 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.61-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 2h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.61.22L2.7 8.48a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.61.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.42.49.42h3.8c.24 0 .45-.18.49-.42l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.48 0 .61-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7z" /></svg><span>Ajustes</span>
      </button>
    </div>
  </div>
</template>
