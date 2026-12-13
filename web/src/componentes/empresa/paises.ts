import { shallowRef } from 'vue'
import { INTL, LEAGUES } from '../../juego/datos/constantes.js'
import { pcSetTab } from '../../pantallas/pc.js'

/** Las ligas nacionales, una por país (Caribe junta varios). */
export interface LigaPais { clave: string; nombre: string; pais: string }
export const LIGAS_PAIS: LigaPais[] = (LEAGUES as unknown as { key: string; name: string }[]).map((l) => ({ clave: l.key, nombre: l.name, pais: l.name.replace('FMS ', '') }))
export const CIMA: LigaPais[] = [{ clave: 'fms_ws', nombre: 'FMS World Series', pais: 'World Series' }, { clave: INTL.key as string, nombre: 'FMS Internacional', pais: 'Internacional' }]

/** La liga que se está mirando en «Por país». Vacía: la primera activa. */
export const elegida = shallowRef('')
export function verPais(clave: string): void {
  elegida.value = clave
  pcSetTab('empresa', 'paises')
}
/** 0,08 se lee como +8 %. */
export const porciento = (n: number): string => { const x = Math.round(n * 100); return x ? `${x > 0 ? '+' : '−'}${Math.abs(x)} %` : 'Sin cambio' }
