<script setup lang="ts">
import { Texto } from '../comunes/Texto'

/** Tarjeta de un speaker, DJ o jurado de tus ligas que puede ir al Internacional. */
export interface FichaIntl {
  nombre: string
  foto: string | null
  etiqueta?: string
  pais: string
  coste?: string
  efectos: string[]
  /** Por qué no se puede elegir ahora. */
  ocupado?: string | null
}

defineProps<{ de: FichaIntl; elegido: boolean; marca?: string }>()
defineEmits<{ pulsar: [] }>()
</script>

<template>
  <button :class="['spk-card', { on: elegido, busy: de.ocupado }]" :aria-disabled="!!de.ocupado || undefined" :title="elegido ? 'Quitar' : 'Elegir'" @click="de.ocupado || $emit('pulsar')">
    <span class="spk-ph"><img v-if="de.foto" :src="de.foto" alt=""><template v-else>{{ de.nombre[0] }}</template></span>
    <span class="spk-body">
      <span class="spk-nm">{{ de.nombre }}<template v-if="de.etiqueta">{{ ' ' }}<small class="tag-mini">{{ de.etiqueta }}</small></template></span>
      <span class="spk-meta">{{ de.pais }}<template v-if="de.coste"> · <b>{{ de.coste }}</b></template></span>
      <span class="spk-fx"><template v-for="(e, i) in de.efectos" :key="i"><br v-if="i"><Texto :t="e" imagenes /></template></span>
      <span v-if="de.ocupado" class="spk-busy">{{ de.ocupado }}</span>
    </span>
    <span v-if="elegido" class="vote-check"><Texto :t="marca ?? '✓'" /></span>
  </button>
</template>
