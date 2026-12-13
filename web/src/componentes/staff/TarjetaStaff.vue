<script setup lang="ts">
import { computed } from 'vue'
import { Texto } from '../comunes/Texto'

/** Tarjeta para elegir o quitar a un host, un DJ o un jurado. */
export interface FichaStaff {
  nombre: string
  foto: string | null
  etiqueta?: string
  pais: string
  coste: string
  local: boolean
  efectos: string[]
  ocupado?: string | null
}

const props = defineProps<{ de: FichaStaff; elegido: boolean }>()
defineEmits<{ pulsar: [] }>()

// con poco alto, la tarjeta de un elegido no enseña sus efectos: se leen al pasar el ratón
const aviso = computed(() => (props.elegido ? ['Quitar', ...props.de.efectos.map((e) => e.replace(/^\S+ /, ''))].join(' · ') : 'Elegir'))
</script>

<template>
  <button :class="['spk-card', { on: elegido, busy: de.ocupado }]" :aria-disabled="!!de.ocupado || undefined" :title="aviso" @click="$emit('pulsar')">
    <span class="spk-ph"><img v-if="de.foto" :src="de.foto" alt=""><template v-else>{{ de.nombre[0] }}</template></span>
    <span class="spk-body">
      <span class="spk-nm">{{ de.nombre }}<template v-if="de.etiqueta">{{ ' ' }}<small class="tag-mini">{{ de.etiqueta }}</small></template></span>
      <span class="spk-meta">{{ de.pais }} · <b>{{ de.coste }}</b> · <span :class="['spk-loc', de.local ? 'l' : 'f']">{{ de.local ? 'Local' : 'Fuera' }}</span></span>
      <span class="spk-fx"><template v-for="(e, i) in de.efectos" :key="i"><br v-if="i"><Texto :t="e" imagenes /></template></span>
      <span v-if="de.ocupado" class="spk-busy">{{ de.ocupado }}</span>
      <span v-if="elegido" class="spk-busy" style="color:var(--muted,var(--gray))">Toca para quitar</span>
    </span>
  </button>
</template>
