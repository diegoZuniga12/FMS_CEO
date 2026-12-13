/** Lo que opinan las redes, con el número que cambia. */
export interface Veredicto { texto: string; delta: number; de: string; sufijo?: string }

function opinionLineUp(delta: number): string {
  if (delta >= 6) return '🔥 La comunidad está encantada'
  if (delta > 0) return '👍 Buena acogida'
  if (delta === 0) return '🤷 Opiniones divididas'
  return delta > -6 ? '👎 Hay quejas' : '💢 La comunidad está indignada'
}

function opinionCruces(delta: number): string {
  if (delta >= 4) return '🔥 Hay ganas de jornada'
  if (delta > 0) return '👍 Buenos cruces'
  return delta === 0 ? '🤷 Opiniones divididas' : '👎 Quejas en redes'
}

/** En el Internacional, en vez del hype de la liga, cambian sus visitas. */
export const veredictoLineUp = (delta: number, internacional: boolean): Veredicto => ({
  texto: opinionLineUp(delta), delta, ...(internacional ? { de: 'Visitas del Internacional', sufijo: '%' } : { de: 'Hype de la liga' }),
})

export const veredictoCruces = (delta: number): Veredicto => ({ texto: opinionCruces(delta), delta, de: 'Hype de la liga' })
