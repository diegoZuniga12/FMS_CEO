<script setup lang="ts">
import { flagOf } from '../../juego/redes/textos.js'
import { useMundo } from '../../vue/mundo'
import Avatar from '../comunes/Avatar.vue'
import { Texto } from '../comunes/Texto'
import { showFreestyler } from '../freestylers/ficha'

/** Un freestyler en una lista: foto, nombre y un dato. Al pulsarlo se abre su ficha. */
const props = withDefaults(defineProps<{ id: string; tam?: number; dato?: string }>(), { tam: 30, dato: '' })
const v = useMundo((c) => { const f = c.persona(props.id); return { f, bandera: f ? (flagOf(f.country) as string) : '' } })
</script>

<template>
  <button class="mu-persona" @click="showFreestyler(id)">
    <Avatar :de="v.f" :tam="tam" />
    <span><b>{{ v.f?.name ?? '—' }}</b><small><Texto :t="v.bandera" imagenes /> {{ dato || v.f?.country }}</small></span>
  </button>
</template>
