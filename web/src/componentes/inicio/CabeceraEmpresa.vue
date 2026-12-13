<script setup lang="ts">
import { maxLeagues, PAND_HYPE, STAR_THRESHOLDS } from '../../juego/datos/constantes.js'
import { gameMode, isPandemic, isSandbox } from '../../juego/nucleo/partida.js'
import { dinero } from '../../mundo/nucleo'
import { dineroCorto } from '../../vue/dinero'
import { empresa, temporada, useJuego } from '../../vue/juego'
import EtiquetaModo from '../comunes/EtiquetaModo.vue'
import Estrellas from '../comunes/Estrellas.vue'

const MAX_ESTRELLAS = STAR_THRESHOLDS.length - 1

function siguienteEstrella(estrellas: number): string {
  if (estrellas >= MAX_ESTRELLAS) return 'Máximo de estrellas'
  return isPandemic()
    ? `Para subir a ${estrellas + 1}★: no cerrar con grandes pérdidas y hype medio ≥ ${PAND_HYPE}`
    : `Al cerrar la temporada: ${estrellas + 1}★ y hasta ${maxLeagues(estrellas + 1)} ligas`
}

const v = useJuego(() => {
  const c = empresa()
  const { number, year, fin } = temporada()
  const gastado = fin.salaries + fin.production
  return {
    nombre: c.name,
    temporada: `Temporada ${number} · ${year}`,
    modo: gameMode() as string,
    estrellas: c.stars,
    cupo: `Hasta ${maxLeagues(c.stars)} ${maxLeagues(c.stars) === 1 ? 'liga' : 'ligas'}${c.stars >= 3 ? ', Internacional desde 4' : ''}`,
    caja: isSandbox() ? '∞' : dinero(c.money),
    enNegativo: c.money < 0,
    reputacion: Math.round(c.reputation),
    siguiente: siguienteEstrella(c.stars),
    ingresos: dineroCorto(fin.income),
    gastos: dineroCorto(gastado),
    saldo: dineroCorto(fin.income - gastado),
    saldoMalo: fin.income < gastado,
  }
})
</script>

<template>
  <header class="cab-fms">
    <div class="cab-quien"><h1>{{ v.nombre }}</h1><p>{{ v.temporada }} <EtiquetaModo :modo="v.modo" /></p></div>
    <div class="cab-nivel"><Estrellas :n="v.estrellas" /><p>{{ v.cupo }}</p><p class="cab-meta">{{ v.siguiente }}</p></div>
    <dl class="cab-cifras">
      <div><dt>Caja</dt><dd :class="{ 'mu-mal': v.enNegativo }">{{ v.caja }}</dd></div>
      <div><dt>Reputación</dt><dd>{{ v.reputacion }}</dd></div>
      <div><dt>Ingresos</dt><dd>{{ v.ingresos }}</dd></div>
      <div><dt>Gastos</dt><dd>{{ v.gastos }}</dd></div>
      <div><dt>Saldo del año</dt><dd :class="v.saldoMalo ? 'mu-mal' : 'mu-bien'">{{ v.saldo }}</dd></div>
    </dl>
  </header>
</template>
