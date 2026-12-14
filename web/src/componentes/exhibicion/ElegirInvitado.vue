<script setup lang="ts">
import { ref } from 'vue'
import { fMatch } from '../../juego/datos/constantes.js'
import { paginar } from '../../pantallas/pc.js'
import type { Freestyler } from '../../tipos'
import { useJuego } from '../../vue/juego'
import Paginador from '../comunes/Paginador.vue'
import TarjetaInvitado from './TarjetaInvitado.vue'

interface Invitado { f: Freestyler; cobra: number }

/** Buscador de invitados con foto, por páginas para que la ventana nunca tenga que deslizarse. */
const props = defineProps<{ id: string; invitados: Invitado[]; elegidos: string[]; columnas: number; ocupado?: number }>()
defineEmits<{ elegir: [id: string] }>()

const ALTO_TARJETA = 156
const ALTO_MAXIMO = 760
/** Márgenes de la ventana, título, buscador y botones. */
const OCUPADO = 216
const filas = (): number => Math.max(props.ocupado ? 1 : 2, Math.floor((Math.min(window.innerHeight, ALTO_MAXIMO) - (props.ocupado ?? OCUPADO)) / ALTO_TARJETA))

const texto = ref('')
const pag = useJuego(() => {
  const q = texto.value.trim().toLowerCase()
  const lista = props.invitados.filter((i) => fMatch(i.f, q)).sort((a, b) => b.f.fama - a.f.fama)
  return paginar(`inv_${props.id}`, lista, filas() * props.columnas, q) as { id: string; p: number; paginas: number; desde: number; hasta: number; total: number; items: Invitado[] }
})
</script>

<template>
  <div>
    <div class="invitar-buscar"><input v-model="texto" type="search" placeholder="Buscar por nombre, país o estilo" aria-label="Buscar invitado"><Paginador :pag="pag" /></div>
    <div class="invitar-lista" :style="{ '--cols': columnas }"><TarjetaInvitado v-for="i in pag.items" :key="i.f.id" :de="i.f" :cobra="i.cobra" :elegido="elegidos.includes(i.f.id)" @click="$emit('elegir', i.f.id)" /></div>
    <p v-if="!pag.total" class="mu-vacio">Nadie coincide con la búsqueda.</p>
  </div>
</template>
