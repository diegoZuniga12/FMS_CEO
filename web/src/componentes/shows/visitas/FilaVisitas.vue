<script setup lang="ts">
import type { Batalla } from '../../../tipos'
import { freestyler } from '../../../vue/juego'
import Contador from '../../comunes/Contador.vue'
import Retrato from '../../comunes/Retrato.vue'

/** Una batalla ya jugada, con el botón para descubrir sus visitas. `destaca`: el número queda en rojo y el botón se va del todo. */
const props = defineProps<{ de: Batalla; centro: string; nota: string; vista: boolean; ms: number; destaca?: boolean }>()
defineEmits<{ revelar: [] }>()

const a = freestyler(props.de.a)
const b = freestyler(props.de.b!)
const ganaA = props.de.result!.winner === props.de.a
const enVisitas = (n: number): string => `${Math.round(n).toLocaleString('es-ES')} visitas`
</script>

<template>
  <div class="fm-srow">
    <div class="fm-sb"><span :class="ganaA ? 'w' : 'l'"><Retrato etiqueta="span" class="fm-face" :de="a" />{{ a.name }}</span><span class="fm-sres">{{ centro }}<small>{{ nota }}</small></span><span :class="[ganaA ? 'l' : 'w', 'r']"><span v-if="de.ep" class="tag-mini ep">EXTRAPLAYER</span>{{ b.name }}<Retrato etiqueta="span" class="fm-face" :de="b" /></span></div>
    <div class="fm-views"><span :class="['fm-vn', { on: vista && destaca }]"><Contador v-if="vista" :hasta="de.views ?? 0" :ms="ms" :formato="enVisitas" /><template v-else>—</template></span><button v-if="!vista || !destaca" class="btn small" :disabled="vista" :style="vista ? 'visibility:hidden' : undefined" @click="$emit('revelar')">Revelar visitas</button></div>
  </div>
</template>
