/** Lo que se lleva elegido de la próxima jornada con formato World Series (wsDraft). */
export interface BorradorWs {
  pairs: [string, string][]
  /** Los dos huecos de extraplayer: `c`, el competidor de la liga; `x`, el invitado. */
  eps: { c: string | null; x: string | null }[]
  sel: string | null
  slot: number | null
  sede?: string | null
}
