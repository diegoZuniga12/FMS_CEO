<script setup lang="ts">
defineProps<{
  columnas: [string, string, string]
  filas: { nombre: string; rival?: string; antes: string; despues: string; cambio: string }[]
  sube?: boolean
}>()
</script>

<template>
  <div class="st-table">
    <div class="st-h"><span v-for="c in columnas" :key="c">{{ c }}</span></div>
    <div v-for="(f, i) in filas" :key="i" class="st-r"><span>{{ f.nombre }}<template v-if="f.rival">{{ ' ' }}<i>vs</i> {{ f.rival }}</template></span><span>{{ f.antes }}</span><span :class="sube ? 'pos-v' : 'neg-v'">{{ f.despues }} <small>{{ sube ? '+' : '−' }}{{ f.cambio }}</small></span></div>
  </div>
</template>
