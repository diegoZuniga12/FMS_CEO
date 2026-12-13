<script setup lang="ts">
import { Texto } from '../comunes/Texto'

/** Fila de Ajustes. La explicación va en el slot; el slot «icono» cambia el emoji por otra cosa. */
defineProps<{ icono?: string; titulo: string; peligro?: boolean }>()
</script>

<template>
  <button :class="['set-item', { danger: peligro }]"><span class="set-ic"><slot name="icono"><Texto :t="icono ?? ''" /></slot></span><span><b>{{ titulo }}</b><small><slot></slot></small></span></button>
</template>
