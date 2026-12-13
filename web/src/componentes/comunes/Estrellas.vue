<script setup lang="ts">
defineProps<{ n: number }>()
</script>

<template>
  <span class="stars" :aria-label="`${n} de 5 estrellas`"><template v-for="i in 5" :key="i"><template v-if="i <= n">★</template><span v-else class="off">★</span></template></span>
</template>
