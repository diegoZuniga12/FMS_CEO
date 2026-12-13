<script setup lang="ts">
import { WS } from '../../juego/datos/constantes.js'
import { isPandemic } from '../../juego/nucleo/partida.js'
import { seasonFormat } from '../../juego/simulacion/batallas-fms.js'
import { setFormat } from '../../juego/simulacion/pretemporada.js'
import { empresa, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import Regla from './Regla.vue'

const TEXTOS: Record<string, string> = {
  f11: '12 competidores por liga, todos contra todos en 11 jornadas (6 batallas por jornada), en formato corto. Descienden el 11º y el 12º; con el Vida o muerte activado hay dos play offs (10º y 9º).',
  ws: 'Las ligas nacionales se juegan como la World Series, con 5 jornadas, cada competidor hace 2 batallas por jornada y hay 2 batallas contra extraplayers. Siempre en formato corto. Contra los extraplayers se puntúa igual que en el resto de batallas. Después, la comunidad opina de los extraplayers como en las exhibiciones.',
  short: 'Random Mode, 2 minutos libres y Deluxe. Cada juez puntúa del 1 al 10 por ronda.',
  long: 'Easy Mode (0-30), Hard Mode (0-30), Temáticas (0-44), Random Mode (0-38), 2 minutos libres (0-30 cada uno) y Deluxe (0-42). Más rondas, más peso de los estilos.',
}

interface Formato { clave: string; nombre: string; bloqueado: boolean; titulo?: string }

const LIBRES: Formato[] = [
  { clave: 'short', nombre: 'Corto', bloqueado: false },
  { clave: 'long', nombre: 'Largo', bloqueado: false },
]
// estos se desbloquean con estrellas
const ESPECIALES = [
  { clave: 'f11', nombre: '11 Jornadas', estrellas: 2, texto: '12 competidores y 11 jornadas' },
  { clave: 'ws', nombre: '5 Jornadas', estrellas: 4, texto: '5 jornadas, 2 batallas por competidor y extraplayers' },
]

function tituloEspecial(texto: string, estrellas: number): string {
  if (isPandemic()) return 'No disponible en el modo Pandemia'
  return empresa().stars < estrellas ? `Se desbloquea con ${estrellas} estrellas` : texto
}

const v = useJuego(() => {
  const s = temporada()
  const actual: string = ['ws', 'f11'].includes(s.format) ? s.format : seasonFormat(s)
  const especiales: Formato[] = ESPECIALES.map(({ clave, nombre, estrellas, texto }) => ({
    clave, nombre, bloqueado: isPandemic() || empresa().stars < estrellas, titulo: tituloEspecial(texto, estrellas),
  }))
  const avisarWs = ['short', 'long'].includes(actual) && s.activeKeys.includes(WS.key)
  return {
    actual,
    formatos: [...LIBRES, ...especiales],
    explicacion: TEXTOS[actual] + (avisarWs ? ' La World Series siempre se juega en formato corto.' : ''),
  }
})
</script>

<template>
  <Regla titulo="Formato de batalla" :nota="v.explicacion">
    <div class="mode-toggle" role="group" aria-label="Formato de batalla">
      <button v-for="f in v.formatos" :key="f.clave" :class="['seg', { on: f.clave === v.actual, locked: f.bloqueado }]" :aria-pressed="f.clave === v.actual" :title="f.titulo" @click="setFormat(f.clave)"><Texto :t="f.bloqueado ? `🔒 ${f.nombre}` : f.nombre" /></button>
    </div>
  </Regla>
</template>
