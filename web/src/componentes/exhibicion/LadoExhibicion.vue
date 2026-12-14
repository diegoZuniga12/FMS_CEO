<script setup lang="ts">
import { exhibCost } from '../../juego/eventos/exhibiciones.js'
import { dineroCorto } from '../../vue/dinero'
import { freestyler, useJuego } from '../../vue/juego'
import Retrato from '../comunes/Retrato.vue'

/** Uno de los dos de la exhibición, con su foto grande. Al tocarlo se quita. */
const props = defineProps<{ clave: string; id: string | null; fijo: boolean }>()
defineEmits<{ quitar: [] }>()

const v = useJuego(() => {
  const f = props.id ? freestyler(props.id) : null
  return f ? { f, datos: `${f.country}, ${dineroCorto(exhibCost(f, props.clave))}` } : null
})
</script>

<template>
  <button v-if="v" type="button" class="exhib-lado" :disabled="fijo" :title="fijo ? undefined : 'Quitar'" @click="$emit('quitar')"><Retrato class="exhib-foto" :de="v.f" etiqueta="span" /><span class="exhib-quien"><strong>{{ v.f.name }}</strong><small>{{ v.datos }}</small></span></button>
  <div v-else class="exhib-lado vacio">Elige a un freestyler</div>
</template>
