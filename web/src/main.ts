import { createApp } from 'vue'
import './estilos/index.css'
import { activarIconos } from './iconos'
import App from './App.vue'
import { activarMundo } from './mundo/conexion'

if (import.meta.env.DEV) await import('./consola')

activarMundo()
activarIconos()
createApp(App).mount('#raiz')
