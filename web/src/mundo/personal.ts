import { campana, conPeso, elegir, entero, entre, lim, prob } from './azar'
import { APELLIDOS, NOMBRES } from './datos/textos'
import { PAISES_MUNDO } from './datos/ciudades'
import { alcanza, pagar } from './finanzas'
import { misFms } from './ligas'
import { bien, dinero, fallo, hoy, masDias, noticia } from './nucleo'
import { DEPTOS, P, PUESTOS } from './parametros'
import type { Ctx, Depto, Empleado, Puesto, Resultado } from './tipos'

const ORDEN: readonly Puesto[] = ['asistente', 'especialista', 'jefe', 'director']
export const LISTA_DEPTOS = Object.keys(DEPTOS) as Depto[]

/* ---------- cuánto rinde cada departamento ---------- */
const tareas = (c: Ctx, d: Depto): number => {
  const { cia } = c.m, mias = misFms(c), ligas = mias.length
  const marcas = mias.reduce((a, k) => a + c.fms.marcas(k.enlace!).filter(Boolean).length, 0)
  return {
    ejecutivo: cia.personal.length / 5, marketing: cia.campanas.filter((x) => !x.cerrada).length + ligas * 0.25, talento: cia.contratos.length * 0.45 + cia.ojeos.length * 0.8, deportivo: cia.programas.length * 0.6 + ligas * 0.2,
    produccion: ligas * 0.5, negocio: marcas * 0.25 + Object.values(cia.rel).filter((r) => r.tratos.length).length * 0.5, finanzas: 0.5 + cia.prestamos.length * 0.4, datos: 0.5 + ligas * 0.1,
  }[d]
}
/** Carga de trabajo en %: por encima de 100 la gente se quema y falla más. */
export function cargaDe(c: Ctx, d: Depto): number {
  const manos = c.m.cia.personal.filter((e) => e.depto === d).reduce((a, e) => a + PUESTOS[e.puesto].peso * 2, 0)
  return Math.round(Math.min(220, (tareas(c, d) / (manos || 0.9)) * 100))
}
const rendimiento = (e: Empleado): number => Math.round(lim(e.hab * (0.55 + e.mot / 220) * (1 - Math.max(0, e.carga - 100) / 260)))
/** De 0 a 100. Sin nadie contratado lo llevas tú, y se nota. */
export function capacidad(c: Ctx, d: Depto): number {
  const suma = c.m.cia.personal.filter((e) => e.depto === d && !e.formacion).reduce((a, e) => a + rendimiento(e) * PUESTOS[e.puesto].peso, 0)
  const jefatura = d === 'ejecutivo' ? 0 : c.m.cia.personal.filter((e) => e.depto === 'ejecutivo').reduce((a, e) => a + rendimiento(e) * PUESTOS[e.puesto].peso, 0) * 0.08
  const extra = d === 'produccion' && Object.values(c.m.cia.rel).some((r) => r.tratos.some((t) => t.tipo === 'produccion')) ? 10 : 0
  return Math.round(lim(14 + 86 * (1 - Math.exp(-(suma + jefatura) / 85)) + extra))
}

/* ---------- contratar y cuidar al equipo ---------- */
export function crearCandidato(c: Ctx, depto?: Depto): Empleado {
  const { m } = c
  const d = depto ?? elegir(m, LISTA_DEPTOS)
  const puesto = conPeso(m, ORDEN, (p) => ({ asistente: 40, especialista: 34, jefe: 12 + m.cia.prest * 0.3, director: m.cia.prest * 0.22 })[p])
  const base = { asistente: 36, especialista: 50, jefe: 61, director: 71 }[puesto]
  const hab = Math.round(lim(base + campana(m) * 7 + m.cia.prest / 14, 20, 94))
  return {
    id: c.nuevoId('e'), nombre: `${elegir(m, NOMBRES)} ${elegir(m, APELLIDOS)}`, pais: elegir(m, PAISES_MUNDO), depto: d, puesto, hab, pot: Math.round(lim(hab + entre(m, 3, 26), 0, 97)), exp: PUESTOS[puesto].exp + entero(m, 0, 3),
    salario: Math.round((PUESTOS[puesto].salario * (0.72 + hab / 155) * entre(m, 0.9, 1.15)) / 100) * 100, mot: entero(m, 62, 88), rep: Math.round(lim(hab * 0.75 + campana(m) * 8)), carga: 0, rend: hab, esp: elegir(m, DEPTOS[d].esp), desde: 0, fallos: 0,
  }
}
export function contratar(c: Ctx, id: string): Resultado {
  const { cia } = c.m
  const e = cia.candidatos.find((x) => x.id === id)
  if (!e) return fallo('Esa persona ya no está disponible.')
  const fichar = e.salario / 12
  if (!alcanza(c, fichar * 3)) return fallo(`Necesitas al menos tres meses de su sueldo en caja (${dinero(fichar * 3)}).`)
  if (e.rep > cia.prest + 55 && e.puesto !== 'asistente') return fallo(`${e.nombre} busca una compañía con más nombre.`)
  cia.candidatos = cia.candidatos.filter((x) => x.id !== id)
  e.desde = hoy(c)
  cia.personal.push(e)
  pagar(c, 'salarios', fichar)
  if (PUESTOS[e.puesto].peso > 1) noticia(c, 'empresa', 1, `${e.nombre} se une a ${c.empresa.name} como ${PUESTOS[e.puesto].nombre.toLowerCase()} de ${DEPTOS[e.depto].nombre}.`)
  return bien(`${e.nombre} empieza hoy en ${DEPTOS[e.depto].nombre}.`)
}
const buscar = (c: Ctx, id: string): Empleado | undefined => c.m.cia.personal.find((x) => x.id === id)
export function despedir(c: Ctx, id: string): Resultado {
  const e = buscar(c, id)
  if (!e) return fallo('No trabaja aquí.')
  const anios = (hoy(c) - e.desde) / 366
  const finiquito = Math.round((e.salario / 12) * (1 + anios))
  pagar(c, 'salarios', finiquito)
  c.m.cia.personal = c.m.cia.personal.filter((x) => x !== e)
  for (const x of c.m.cia.personal) if (x.depto === e.depto) x.mot = lim(x.mot - 6)
  return bien(`${e.nombre} deja la compañía. Finiquito: ${dinero(finiquito)}.`)
}
export function puedeAscender(e: Empleado): string | null {
  const i = ORDEN.indexOf(e.puesto) + 1
  const sig = ORDEN[i]
  if (!sig) return 'Ya está en lo más alto.'
  if (e.exp < PUESTOS[sig].exp) return `Le faltan ${Math.ceil(PUESTOS[sig].exp - e.exp)} años de experiencia.`
  return e.hab < 38 + i * 9 ? 'Todavía no tiene nivel para el puesto.' : null
}
export function ascender(c: Ctx, id: string): Resultado {
  const e = buscar(c, id)
  if (!e) return fallo('No trabaja aquí.')
  const no = puedeAscender(e)
  if (no) return fallo(no)
  e.puesto = ORDEN[ORDEN.indexOf(e.puesto) + 1]!
  e.salario = Math.round(Math.max(e.salario * 1.25, PUESTOS[e.puesto].salario * 0.9) / 100) * 100
  e.mot = lim(e.mot + 18)
  return bien(`${e.nombre} pasa a ser ${PUESTOS[e.puesto].nombre.toLowerCase()}. Nuevo sueldo: ${dinero(e.salario)} al año.`)
}
export const costoFormacion = (e: Empleado): number => Math.round((1200 + e.hab * 45) / 100) * 100
export function formar(c: Ctx, id: string): Resultado {
  const e = buscar(c, id)
  if (!e) return fallo('No trabaja aquí.')
  if (e.formacion) return fallo(`${e.nombre} ya está en un curso.`)
  if (e.hab >= e.pot - 1) return fallo(`${e.nombre} ya ha dado todo lo que puede dar.`)
  if (!alcanza(c, costoFormacion(e))) return fallo('No hay dinero para el curso.')
  pagar(c, 'formacion', costoFormacion(e))
  e.formacion = masDias(c, 56)
  e.mot = lim(e.mot + 5)
  return bien(`${e.nombre} empieza un curso de ocho semanas. Mientras dura no cuenta en su departamento.`)
}

/* ---------- cada semana y cada mes ---------- */
export function semanaPersonal(c: Ctx): void {
  for (const e of c.m.cia.personal) if (e.formacion && e.formacion <= hoy(c)) {
    e.formacion = undefined
    e.hab = Math.round(lim(e.hab + Math.max(1, (e.pot - e.hab) * entre(c.m, 0.15, 0.4)), 0, e.pot))
  }
}
const FALLOS: Record<Depto, (c: Ctx, e: Empleado) => string> = {
  ejecutivo: (c) => { c.m.cia.personal.forEach((x) => { x.mot = lim(x.mot - 3) }); return 'una reunión mal llevada desanima al equipo' },
  marketing: (c) => { const x = c.m.cia.campanas.find((y) => !y.cerrada); if (x) x.alcance *= 0.85; c.m.cia.prest = lim(c.m.cia.prest - 0.4); return 'un mensaje desafortunado en redes' },
  talento: (c) => { const x = c.m.cia.contratos[0]; if (x) x.sat = lim(x.sat - 8); return 'un malentendido con un representado' },
  deportivo: (c) => { const x = c.m.cia.programas[0]; if (x) x.avance = Math.max(0, x.avance - 0.1); return 'un entrenamiento mal planteado' },
  produccion: (c) => { pagar(c, 'produccion', 900); return 'un pedido de material equivocado' },
  negocio: (c) => { const x = Object.values(c.m.cia.rel).find((r) => r.contacto); if (x) x.v = lim(x.v - 5, -100, 100); return 'una llamada que no se devolvió a tiempo' },
  finanzas: (c) => { pagar(c, 'otros', 1200); return 'un pago fuera de plazo' },
  datos: () => 'una previsión con datos viejos',
}
export function mesPersonal(c: Ctx): void {
  const { cia } = c.m
  for (const e of [...cia.personal]) {
    e.carga = cargaDe(c, e.depto)
    e.exp += 1 / 12
    e.mot = lim(e.mot + (64 - e.mot) * 0.05 - Math.max(0, e.carga - 110) * 0.05 + (cia.prest > 50 ? 0.4 : 0) + campana(c.m) * 1.5)
    if (e.hab < e.pot && prob(c.m, 0.18)) e.hab++
    e.rend = rendimiento(e)
    if (prob(c.m, 0.055 * (1.25 - e.hab / 100) * Math.max(0.6, e.carga / 100))) { e.fallos++; noticia(c, 'empresa', 1, `${DEPTOS[e.depto].nombre}: ${FALLOS[e.depto](c, e)} (${e.nombre}).`) }
    if (e.mot < 24 && prob(c.m, 0.35)) marcharse(c, e, 'llevaba tiempo sin motivación')
    else if (e.rep > 62 && prob(c.m, 0.008 + Math.max(0, 70 - e.mot) / 2200)) marcharse(c, e, 'se va a otra organización')
  }
  cia.candidatos = cia.candidatos.filter(() => !prob(c.m, 0.3))
  while (cia.candidatos.length < P.compania.candidatos) cia.candidatos.push(crearCandidato(c))
}
function marcharse(c: Ctx, e: Empleado, por: string): void {
  c.m.cia.personal = c.m.cia.personal.filter((x) => x !== e)
  noticia(c, 'empresa', PUESTOS[e.puesto].peso > 1 ? 2 : 1, `${e.nombre} (${DEPTOS[e.depto].nombre}) deja ${c.empresa.name}: ${por}.`)
  if (por.includes('otra') && prob(c.m, 0.8)) { const o = elegir(c.m, c.m.orgs.filter((x) => x.activa)); o.staff.ges = lim(o.staff.ges + e.hab / 25) }
}
export function cambiarModo(c: Ctx, d: Depto, modo: 'manual' | 'recomienda' | 'delega'): Resultado {
  if (modo === 'delega' && !c.m.cia.personal.some((e) => e.depto === d)) return fallo(`No hay nadie en ${DEPTOS[d].nombre} a quien delegar.`)
  c.m.cia.deptos[d].modo = modo
  return bien(`${DEPTOS[d].nombre}: ${{ manual: 'decides tú todo', recomienda: 'te propondrán y tú decides', delega: 'decidirán por su cuenta' }[modo]}.`)
}
