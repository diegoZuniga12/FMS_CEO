<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { spFx } from '../../juego/economia/patrocinadores.js'
import type { Patrocinador } from '../../tipos'
import { Texto } from '../comunes/Texto'

const props = defineProps<{ de: Patrocinador }>()

const efecto = spFx(props.de) as { txt: string; only?: string } | null
const soloEn = efecto?.only ? ldef(efecto.only)!.name : null
</script>

<template>
  <span v-if="efecto" class="sp-fx"><Texto :t="`⚡ ${efecto.txt}`" /><template v-if="soloEn">{{ ' ' }}<small>(solo en {{ soloEn }}; en otra liga es un patrocinador normal)</small></template></span>
</template>
