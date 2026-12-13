import { lim, r1 } from './azar'
import { bien, dinero, fallo, mesDe } from './nucleo'
import type { Categoria, CorteMotor, Ctx, Mes, Resultado } from './tipos'

/** Las cuentas de la FMS: un solo libro para las ligas y la compañía, porque la caja es una sola. */
export function mesActual(c: Ctx): Mes {
  const { libro } = c.m.cia
  const mes = mesDe(c.dia)
  const ultimo = libro[libro.length - 1]
  if (ultimo && ultimo.a === c.anio && ultimo.m === mes) return ultimo
  const nuevo: Mes = { a: c.anio, m: mes, in: {}, out: {} }
  libro.push(nuevo)
  if (libro.length > 480) libro.shift()
  return nuevo
}
export function cobrar(c: Ctx, cat: Categoria, monto: number): void {
  const n = Math.round(monto)
  if (n <= 0) return
  c.empresa.money += n
  const { in: entra } = mesActual(c)
  entra[cat] = (entra[cat] ?? 0) + n
}
export function pagar(c: Ctx, cat: Categoria, monto: number): void {
  const n = Math.round(monto)
  if (n <= 0) return
  c.empresa.money -= n
  const { out } = mesActual(c)
  out[cat] = (out[cat] ?? 0) + n
}
/** Las ligas ya han movido la caja en el motor de siempre: aquí solo se apunta la diferencia desde la última vez. */
export function cuadrar(c: Ctx, hay: Omit<CorteMotor, 'a'>): void {
  const { cia } = c.m
  const antes: CorteMotor = cia.corte?.a === c.anio ? cia.corte : { a: c.anio, income: 0, views: 0, sponsors: 0, salaries: 0, production: 0 }
  const d = { income: hay.income - antes.income, views: hay.views - antes.views, sponsors: hay.sponsors - antes.sponsors, salaries: hay.salaries - antes.salaries, production: hay.production - antes.production }
  if (!Object.values(d).some(Boolean)) return
  const mes = mesActual(c)
  const suma = (x: Mes['in'], cat: Categoria, n: number): void => { if (n) x[cat] = (x[cat] ?? 0) + Math.round(n) }
  suma(mes.in, 'taquilla', d.income - d.views - d.sponsors)
  suma(mes.in, 'medios', d.views)
  suma(mes.in, 'patrocinios', d.sponsors)
  suma(mes.out, 'fichajes', d.salaries)
  suma(mes.out, 'produccion', d.production)
  cia.corte = { a: c.anio, ...hay }
}
export const alcanza = (c: Ctx, monto: number): boolean => !!c.empresa.infinite || c.empresa.money >= monto

export interface Balance { entra: number; sale: number; saldo: number; in: Partial<Record<Categoria, number>>; out: Partial<Record<Categoria, number>> }
export function balance(meses: readonly Mes[]): Balance {
  const b: Balance = { entra: 0, sale: 0, saldo: 0, in: {}, out: {} }
  for (const mes of meses) {
    for (const [k, v] of Object.entries(mes.in) as [Categoria, number][]) { b.in[k] = (b.in[k] ?? 0) + v; b.entra += v }
    for (const [k, v] of Object.entries(mes.out) as [Categoria, number][]) { b.out[k] = (b.out[k] ?? 0) + v; b.sale += v }
  }
  b.saldo = b.entra - b.sale
  return b
}
export const balanceAnio = (c: Ctx, a: number): Balance => balance(c.m.cia.libro.filter((x) => x.a === a))
/** Gastos que se repiten todos los meses: personal, contratos y cuotas. */
export function gastoFijo(c: Ctx): { personal: number; contratos: number; prestamos: number; total: number } {
  const { cia } = c.m
  const personal = cia.personal.reduce((a, e) => a + e.salario / 12, 0)
  const contratos = cia.contratos.reduce((a, x) => a + x.mensual, 0)
  const prestamos = cia.prestamos.reduce((a, p) => a + Math.min(p.cuota, p.resta), 0)
  return { personal, contratos, prestamos, total: personal + contratos + prestamos }
}
export const deuda = (c: Ctx): number => c.m.cia.prestamos.reduce((a, p) => a + p.resta, 0)
/** Lo que un banco te deja como mucho, y a qué interés. Cuanto más prestigio y menos deuda, mejor. */
export function credito(c: Ctx): { max: number; interes: number } {
  const { prest, personal } = c.m.cia
  const fin = personal.some((e) => e.depto === 'finanzas') ? 0.015 : 0
  const max = Math.max(0, 40000 + prest * 5200 + c.empresa.stars * 40000 - deuda(c) * 1.2)
  return { max: Math.round(max / 5000) * 5000, interes: lim(0.17 - prest / 900 - fin + deuda(c) / 4e6, 0.05, 0.3) }
}

/* ---------- préstamos ---------- */
/** Cuota mensual de un préstamo: la misma cuenta para enseñarla y para firmarla. */
export const cuotaDe = (monto: number, meses: number, interes: number): number => Math.ceil(Math.round(monto * (1 + (interes * meses) / 24)) / meses)
export function pedirPrestamo(c: Ctx, monto: number, meses: 12 | 24 | 36): Resultado {
  const K = credito(c)
  if (!(monto >= 5000)) return fallo('El mínimo es 5.000 €.')
  if (monto > K.max) return fallo(`El banco te deja ${dinero(K.max)} como mucho.`)
  const total = Math.round(monto * (1 + (K.interes * meses) / 24))
  c.m.cia.prestamos.push({ id: c.nuevoId('z'), total, resta: total, cuota: cuotaDe(monto, meses, K.interes), interes: r1(K.interes * 100) })
  cobrar(c, 'prestamos', monto)
  return bien(`Entran ${dinero(monto)}. Devuelves ${dinero(total)} en ${meses} cuotas.`)
}
export function adelantarPrestamo(c: Ctx, id: string): Resultado {
  const p = c.m.cia.prestamos.find((x) => x.id === id)
  if (!p) return fallo('Ese préstamo ya está pagado.')
  const pago = Math.round(p.resta * 0.96)
  if (!alcanza(c, pago)) return fallo(`Hacen falta ${dinero(pago)}.`)
  pagar(c, 'deuda', pago)
  c.m.cia.prestamos = c.m.cia.prestamos.filter((x) => x !== p)
  return bien(`Préstamo cancelado por ${dinero(pago)}: te ahorras parte de los intereses.`)
}
