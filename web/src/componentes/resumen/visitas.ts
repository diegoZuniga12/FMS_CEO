import { fuDef } from '../../juego/competiciones/ascenso.js'
import { EXTRA_IMG } from '../../juego/datos/imagenes.js'
import { ldef, LOGOS } from '../../juego/datos/constantes.js'

const logos = LOGOS as Record<string, string>

/** La FMS Under de una liga se guarda como «fu_» y la clave de la liga. */
const esUnder = (clave: string): boolean => clave.startsWith('fu_')
const ligaDe = (clave: string): string => clave.slice(3)

export function logoFms(clave: string): string | undefined {
  return esUnder(clave) ? (EXTRA_IMG as Record<string, string>).fms_under || logos[ligaDe(clave)] : logos[clave]
}
export function nombreFms(clave: string): string {
  return esUnder(clave) ? fuDef(ligaDe(clave)).name : ldef(clave)!.name
}

/** Visitas de un freestyler en la temporada. */
export interface VisitasFreestyler { id: string; views: number; n: number; keys: string[] }
