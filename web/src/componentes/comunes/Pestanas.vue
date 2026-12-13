<script setup lang="ts">
import { PC_TAB, pcSetTab } from '../../pantallas/pc.js'
import { useJuego } from '../../vue/juego'

/** Pestañas de PC. Cada una se rellena con un slot que se llama como su clave. */
export interface Pestana { clave: string; titulo: string; cuenta?: string | null; completa?: boolean }

const props = defineProps<{ id: string; pestanas: Pestana[] }>()

const activa = useJuego(() => {
  const elegida = (PC_TAB as Record<string, string>)[props.id]
  return (props.pestanas.find((p) => p.clave === elegida) ?? props.pestanas[0]!).clave
})
</script>

<template>
  <div class="pc-tabs" role="tablist">
    <button v-for="p in pestanas" :key="p.clave" :class="['pc-tab', { on: p.clave === activa }]" role="tab" :aria-selected="p.clave === activa" @click="pcSetTab(id, p.clave)">{{ p.titulo }}<i v-if="p.cuenta" :class="{ ok: p.completa }">{{ p.cuenta }}</i></button>
    <slot name="extra"></slot>
  </div>
  <slot :name="activa"></slot>
</template>
