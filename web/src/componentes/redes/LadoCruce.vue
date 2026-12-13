<script setup lang="ts">
import { computed } from 'vue'
import { freestyler } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'

/** Uno de los dos de un enfrentamiento. Sin id, todavía depende del «Vida o muerte». */
const props = defineProps<{ id: string | null; derecha?: boolean }>()

const quien = computed(() => (props.id ? freestyler(props.id) : null))
const nombre = computed(() => quien.value?.name ?? 'Ganador del V/M')
</script>

<template>
  <div :class="['pv-side', { r: derecha }]">
    <b v-if="derecha">{{ nombre }}</b>
    <Retrato v-if="quien" etiqueta="span" class="fm-face" :de="quien" />
    <span v-else class="fm-face" style="display:inline-flex;align-items:center;justify-content:center;font-weight:900;background:var(--line)">?</span>
    <b v-if="!derecha">{{ nombre }}</b>
  </div>
</template>
