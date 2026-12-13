<script setup lang="ts">
import { computed } from 'vue'

/** Paginador para listas dentro de una ventana: la página vive en la propia ventana. */
const hoja = defineModel<number>({ required: true })
const props = defineProps<{ total: number; por: number }>()
const ultima = computed(() => Math.max(0, Math.ceil(props.total / props.por) - 1))
</script>

<template>
  <div v-if="ultima" class="pc-pagerow"><span class="pc-pager"><button class="btn small" :disabled="!hoja" aria-label="Página anterior" @click="hoja--">‹</button>{{ hoja + 1 }} de {{ ultima + 1 }}<button class="btn small" :disabled="hoja >= ultima" aria-label="Página siguiente" @click="hoja++">›</button></span></div>
</template>
