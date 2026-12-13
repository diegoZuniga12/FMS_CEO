<script setup lang="ts">
import { ref } from 'vue'
import { ldef, nrm } from '../../juego/datos/constantes.js'
import { twHandle } from '../../juego/redes/textos.js'
import type { TuitsCampeon } from '../../tipos'
import { useEspera } from '../../vue/espera'
import { freestyler, temporada } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'
import { useMuro } from './muro'
import VentanaRedes from './VentanaRedes.vue'

/** Reacciones al campeón de una liga o del Internacional. */
const { clave, de } = defineProps<{ clave: string; de: TuitsCampeon }>()

const PRIMER_TUIT = 500
const CADA_TUIT = 550

const mayuscula = (texto: string): string => texto.charAt(0).toUpperCase() + texto.slice(1)

const quien = freestyler(de.id)
const def = ldef(clave)!
const titulos = de.titles > 1
  ? `${de.titles} títulos de ${def.name}${de.streak > 1 ? ` · ${de.streak} seguidos` : ''}`
  : `Primer título de ${def.name}`

const { esperar, cortar } = useEspera()
const { muro, publicados, publicarHasta } = useMuro(de.tweets)
const saltado = ref(false)

async function contar(): Promise<void> {
  await esperar(PRIMER_TUIT)
  while (publicados.value < de.tweets.length) {
    publicarHasta(publicados.value + 1)
    await esperar(CADA_TUIT)
  }
}

function revelarTodo(): void {
  cortar()
  publicarHasta(de.tweets.length)
  saltado.value = true
}

void contar()
</script>

<template>
  <VentanaRedes
    :clave="clave" :titulo="`${def.name} ${temporada().year} · ${mayuscula(de.cw)}`"
    :etiqueta="mayuscula(twHandle(quien.name)) + mayuscula(nrm(de.cw).replace(/[^a-z]/g, ''))"
    :muro="muro" :completo="saltado" @todo="revelarTodo"
  >
    <div class="ch-card">
      <Retrato class="ch-ph" :de="quien" /><div class="ch-trophy"><Texto t="🏆" imagenes /></div>
      <div class="ch-name">{{ quien.name }}</div><div class="ch-word">{{ de.cw.toUpperCase() }}</div><div class="ch-meta">{{ titulos }}</div>
    </div>
  </VentanaRedes>
</template>
