/** Los últimos puestos de una liga: quién baja y quién se la juega. */
export const DESCIENDEN = 2

const PLAZAS_LIGA_LARGA = 12

/** Puestos que juegan el «Vida o muerte»: el de encima del descenso, y en las ligas de 12 los dos de encima. */
export function vaAPlayOff(i: number, total: number): boolean {
  return i === total - 3 || (total >= PLAZAS_LIGA_LARGA && i === total - 4)
}
