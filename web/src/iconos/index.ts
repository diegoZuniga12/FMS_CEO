import { usarIconos } from './trozos'
import './iconos.css'

declare global {
  interface Window { ICONOS_ACTIVOS?: boolean }
}

/**
 * En PC (con ratón) los emojis se ven como iconos; el móvil se queda como estaba.
 * Quien los cambia es el componente <Texto>.
 */
export function activarIconos(): void {
  if (!usarIconos()) return
  window.ICONOS_ACTIVOS = true
  document.documentElement.classList.add('con-iconos')
}
