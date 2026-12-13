<script setup lang="ts">
import type { Freestyler } from '../../tipos'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'

/** Uno del line up. Con rival, la plaza se decide en un «Vida o muerte» y salen los dos. */
defineProps<{ de: Freestyler; rival: Freestyler | null }>()
</script>

<template>
  <div v-if="rival" class="lu-card po">
    <div class="lu-ph lu-po"><span class="lu-q">?</span><Retrato etiqueta="span" class="lu-pof" :de="de" /><Retrato etiqueta="span" class="lu-pof r" :de="rival" /></div>
    <div class="lu-nm">{{ de.name }} / {{ rival.name }}</div>
    <div class="lu-mt"><span class="tag-mini po-tag"><Texto t="⚔️ Vida o muerte" /></span></div>
  </div>
  <div v-else class="lu-card">
    <Retrato class="lu-ph" :de="de" />
    <div class="lu-nm">{{ de.name }}</div>
    <div class="lu-mt"><span>{{ de.country }}</span><EtiquetaEstilo :de="de" /></div>
  </div>
</template>
