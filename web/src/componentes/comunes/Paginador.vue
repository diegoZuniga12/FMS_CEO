<script setup lang="ts">
import { pcSetPage } from '../../pantallas/pc.js'

/** Lo que devuelve paginar() de pc.js, sin la lista. */
defineProps<{ pag: { id: string; p: number; paginas: number; desde: number; hasta: number; total: number } }>()
</script>

<template>
  <span v-if="pag.paginas > 1" class="pc-pager">
    <button class="btn" :disabled="pag.p === 0" aria-label="Página anterior" @click="pcSetPage(pag.id, pag.p - 1)">‹</button>{{ pag.desde }}–{{ pag.hasta }} de {{ pag.total }}<button class="btn" :disabled="pag.p >= pag.paginas - 1" aria-label="Página siguiente" @click="pcSetPage(pag.id, pag.p + 1)">›</button>
  </span>
</template>
