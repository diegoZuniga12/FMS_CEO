<script setup lang="ts">
import { onMounted } from 'vue'
import { useEspera } from '../../../vue/espera'
import { ritmo } from '../espectaculo'
import Escenario from './Escenario.vue'

defineProps<{ logo: string; j: number }>()
const emit = defineEmits<{ fin: [] }>()

const { esperar } = useEspera()

onMounted(async () => {
  await esperar(3200 * ritmo())
  emit('fin')
})
</script>

<template>
  <Escenario><div class="fm-intro"><img :src="logo" alt=""><div class="fm-intro-small">Empieza la</div><div class="fm-intro-big">Jornada {{ j + 1 }}</div></div></Escenario>
</template>
