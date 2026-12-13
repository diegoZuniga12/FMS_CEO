<script lang="ts">
import type { Freestyler } from '../../tipos'

export interface Bando { quien: Freestyler | undefined; nombre: string; nota?: string; extra?: boolean }
</script>
<script setup lang="ts">
import Retrato from '../comunes/Retrato.vue'

/** Uno contra otro: foto, nombre y marcador. Es la misma pieza para una batalla pendiente, jugada o de otro año. */
defineProps<{ a: Bando; b: Bando; gana?: 'a' | 'b' | null; marcador?: [string, string] | null; replica?: boolean }>()
</script>

<template>
  <article :class="['match', { jugado: gana }]">
    <div v-for="[lado, x] in ([['a', a], ['b', b]] as const)" :key="lado" :class="['match-side', lado, gana && (gana === lado ? 'win' : 'lose')]">
      <Retrato v-if="x.quien" class="match-foto" :de="x.quien" /><div v-else class="match-foto nadie">?</div>
      <div class="match-quien"><strong>{{ x.nombre }}<span v-if="x.extra" class="tag-mini ep" title="Extraplayer">EP</span></strong><small v-if="gana === lado">{{ replica ? 'Gana en réplica' : 'Gana' }}</small><small v-else-if="x.nota">{{ x.nota }}</small></div>
    </div>
    <div v-if="marcador" class="match-marcador" title="Puntos de batalla (PTB)"><b :class="{ win: gana === 'a' }">{{ marcador[0] }}</b><b :class="{ win: gana === 'b' }">{{ marcador[1] }}</b></div>
    <div v-else class="match-marcador vs">vs</div>
    <div v-if="$slots.default" class="match-pie"><slot></slot></div>
  </article>
</template>
