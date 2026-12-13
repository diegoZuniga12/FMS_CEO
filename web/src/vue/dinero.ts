const decimal = (n: number): string => n.toLocaleString('es-ES', { maximumFractionDigits: 1 })

/** Dinero abreviado, igual en toda la interfaz: 850 €, 61,8 K€, 2,9 M€. */
export function dineroCorto(n: number): string {
  const x = Math.abs(n)
  const signo = n < 0 ? '−' : ''
  if (x >= 999_950) return `${signo}${decimal(x / 1e6)} M€`
  return x >= 1000 ? `${signo}${decimal(x / 1000)} K€` : `${signo}${Math.round(x)} €`
}
