export interface Boton {
  texto: string
  accion: () => void
  tipo?: 'primary' | 'danger'
  bloqueado?: boolean
  bandera?: string
}
