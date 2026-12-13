<script setup lang="ts">
import { leerFoto } from '../../pantallas/nucleo/imagenes.js'
import { toast } from '../../pantallas/nucleo/interfaz.js'

withDefaults(defineProps<{ titulo?: string }>(), { titulo: 'Elegir imagen' })
const foto = defineModel<string | null>({ required: true })

async function elegir(e: Event): Promise<void> {
  const archivo = (e.target as HTMLInputElement).files?.[0]
  if (!archivo) return
  try {
    foto.value = await leerFoto(archivo)
  } catch {
    toast('No se pudo leer esa imagen.')
  }
}
</script>

<template>
  <label class="nf-photo" :title="titulo"><img v-if="foto" :src="foto" alt=""><span v-else>Subir<br>imagen</span><input type="file" accept="image/*" @change="elegir"></label>
</template>
