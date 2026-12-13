<script setup lang="ts">
import { isTeamRQ } from '../../juego/eventos/whatsapp.js'
import { useJuego } from '../../vue/juego'

/** Marca junto al nombre de los que patrocina Rodrigo Quesada. */
const props = defineProps<{ id: string }>()

const loEs = useJuego(() => !!isTeamRQ(props.id))
</script>

<template><template v-if="loEs">{{ ' ' }}<span class="rq-mark" title="Team RQ">RQ</span></template></template>
