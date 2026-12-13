import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // rutas relativas: sirve igual en una subcarpeta de XAMPP o dentro de la app de escritorio
  base: './',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  // los datos y textos del juego pesan ~1 MB: es esperado
  build: { chunkSizeWarningLimit: 1600 },
})
