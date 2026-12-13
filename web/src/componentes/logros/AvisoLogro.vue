<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Logro } from '../../tipos'
import { useEspera } from '../../vue/espera'
import InsigniaLogro from './InsigniaLogro.vue'

/** «Logro desbloqueado»: entra, se queda un rato y sale. */
const props = defineProps<{ logro: Logro; alAcabar: () => void }>()

const A_LA_VISTA = 4200
const SALIENDO = 450

const dentro = ref(false)
const { esperar } = useEspera()

onMounted(async () => {
  requestAnimationFrame(() => { dentro.value = true })
  await esperar(A_LA_VISTA)
  dentro.value = false
  await esperar(SALIENDO)
  props.alAcabar()
})
</script>

<template>
  <div :class="['ach-pop', { in: dentro }]"><span class="ach-pop-ic"><InsigniaLogro :logro="logro" :tam="30" /></span><span class="ach-pop-tx"><small>Logro desbloqueado{{ logro.pts ? ` · ${logro.pts}G` : '' }}</small><b>{{ logro.name }}</b></span></div>
</template>
