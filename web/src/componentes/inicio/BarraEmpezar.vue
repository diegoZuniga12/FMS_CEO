<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { lgSize } from '../../juego/simulacion/ligas.js'
import { startSeason } from '../../juego/simulacion/simulacion.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import type { Temporada } from '../../tipos'
import { temporada, useJuego } from '../../vue/juego'
import { abrirVentana } from '../../vue/ventanas'
import FaltaPorHacer from './FaltaPorHacer.vue'
import { fechasDe, pendientesDe } from './pretemporada'

/** Siempre dice qué toca ahora y lleva allí. Con todo hecho, empieza la temporada. */
interface Toca { texto: string; boton: string; ir: () => void }

function loSiguiente(s: Temporada): Toca | null {
  if (!s.activeKeys.length) return { texto: 'Elige qué liga quieres organizar.', boton: '', ir: () => {} }
  const corta = s.activeKeys.find((k) => s.leagues[k]!.competitors.length < lgSize(k, s))
  if (corta) {
    const faltan: number = lgSize(corta, s) - s.leagues[corta]!.competitors.length
    const nombre: string = ldef(corta)!.name
    return { texto: `Completa la plantilla de ${nombre}: ${faltan === 1 ? 'falta 1' : `faltan ${faltan}`}.`, boton: 'Ir a fichar', ir: () => goto('league', { key: corta }) }
  }
  const { puestas, total } = fechasDe(s)
  return puestas < total ? { texto: `Pon fecha a las ${total - puestas} jornadas que faltan.`, boton: 'Abrir calendario', ir: () => goto('calendar', { from: 'dashboard' }) } : null
}

const v = useJuego(() => {
  const s = temporada()
  const faltan = pendientesDe(s)
  return { year: s.year, faltan, toca: faltan.length ? loSiguiente(s) : null }
})

const verTodo = (): void => abrirVentana(FaltaPorHacer, { faltan: pendientesDe(temporada()) })

function empezar(): void {
  if (pendientesDe(temporada()).length) verTodo()
  else startSeason()
}
</script>

<template>
  <div class="pc-startbar pre-barra">
    <p v-if="v.faltan.length"><b>Ahora toca</b> {{ v.toca?.texto ?? `${v.faltan[0]}.` }}</p><p v-else><b>Todo listo.</b> Ya puedes empezar la temporada.</p>
    <button v-if="v.faltan.length > 1" type="button" class="enlace" @click="verTodo">Ver las {{ v.faltan.length }} cosas que faltan</button>
    <button v-if="v.toca?.boton" class="btn primary" @click="v.toca.ir()">{{ v.toca.boton }}</button>
    <button :class="['btn', v.faltan.length ? 'is-disabled' : 'primary']" :aria-disabled="v.faltan.length > 0 || undefined" @click="empezar">Iniciar temporada {{ v.year }}</button>
  </div>
</template>
