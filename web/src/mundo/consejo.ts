import { lim, prob } from './azar'
import { cabeTrato, estadoRelacion, proponerTrato, relacionCia, reunirse, TRATOS, leerTrato } from './alianzas'
import { leerOferta, ofertaBase, ofrecer, valorJusto } from './contratos'
import { ciudad } from './datos/ciudades'
import { costoPrograma, DATOS_FUENTE, enviarOjeo, iniciarPrograma } from './desarrollo'
import { adelantarPrestamo, deuda, gastoFijo } from './finanzas'
import { costoMejora, esperaMejora, gananciaMejora, mejorarProduccion, misFms, proximaFecha } from './ligas'
import { campanasLibres, lanzarCampana } from './marketing'
import { bien, coma, dinero, fallo, nombreDe, nombreOrg, noticia } from './nucleo'
import { DEPTOS, PROGRAMAS } from './parametros'
import { capacidad, contratar, LISTA_DEPTOS } from './personal'
import { buscarMarca, encaje, esperaMarca, mejorColocacion, pideMarca, situacion } from './patrocinios'
import { marcaDeLiga } from './fms'
import type { Accion, Atributo, Canal, Ctx, Depto, Recomendacion, Resultado, TipoAlianza, TipoContrato, TipoPrograma } from './tipos'

/**
 * Tu equipo mira el mundo y propone. Cada propuesta dice por qué, cuánto cuesta y qué haría:
 * la puedes aceptar, descartar o dejar que el departamento decida solo.
 */
type Idea = Omit<Recomendacion, 'id' | 'depto' | 'conf'>

/* ---------- lo que se puede ejecutar ---------- */
const ACCIONES: Record<string, (c: Ctx, a: unknown[]) => Resultado> = {
  contratar: (c, [id]) => contratar(c, String(id)),
  programa: (c, [f, t, q]) => iniciarPrograma(c, String(f), t as TipoPrograma, q as 1 | 2 | 3),
  fichar: (c, [f, t]) => fichar(c, String(f), t as TipoContrato),
  ojeo: (c, [p, f]) => enviarOjeo(c, String(p), f as keyof typeof DATOS_FUENTE),
  reunion: (c, [o]) => reunirse(c, String(o)),
  trato: (c, [o, t]) => proponerTrato(c, String(o), t as TipoAlianza),
  marca: (c, [m]) => buscarMarca(c, String(m)),
  colocar: (c, [clave, id]) => colocarOferta(c, String(clave), String(id)),
  campana: (c, [canal, objetivo, ref, pais, ppto, semanas]) => lanzarCampana(c, { canal: canal as Canal, objetivo: objetivo as 'evento' | 'marca' | 'talento', ref: ref ? String(ref) : undefined, pais: String(pais), seg: 'jovenes', ppto: Number(ppto), semanas: Number(semanas) }),
  mejora: (c, [id]) => mejorarProduccion(c, String(id)),
  prestamo: (c, [id]) => adelantarPrestamo(c, String(id)),
}
export const ejecutar = (c: Ctx, a: Accion): Resultado => ACCIONES[a.tipo]?.(c, a.args) ?? fallo('Esa acción ya no existe.')

/** Si pide algo más de lo previsto, el equipo se lo da: para eso se le encarga. */
function fichar(c: Ctx, f: string, t: TipoContrato): Resultado {
  const r = ofrecer(c, f, ofertaBase(c, f, t))
  return r.contra ? ofrecer(c, f, r.contra) : r
}
/** El hueco se busca al aceptar: entre medias se puede haber ocupado otro. */
function colocarOferta(c: Ctx, clave: string, id: string): Resultado {
  const hueco = c.fms.marcas(clave).findIndex((x, i) => !x && i < c.fms.huecos)
  if (hueco < 0) return fallo('Esa liga ya no tiene huecos de patrocinio libres.')
  const r = c.fms.colocar(clave, hueco, id)
  return r.txt ? r : fallo('Esa oferta ya no está.')
}

/* ---------- qué propone cada departamento ---------- */
const PROPONE: Record<Depto, (c: Ctx) => Idea[]> = {
  ejecutivo(c) {
    const fijo = gastoFijo(c).total * 12
    const cabe = (sueldo: number): boolean => !!c.empresa.infinite || fijo + sueldo < c.empresa.money * 0.3
    const flojo = [...LISTA_DEPTOS].filter((d) => d !== 'ejecutivo').sort((a, b) => capacidad(c, a) - capacidad(c, b))
    return flojo.flatMap((d) => {
      const x = c.m.cia.candidatos.filter((e) => e.depto === d && cabe(e.salario)).sort((a, b) => b.hab / b.salario ** 0.35 - a.hab / a.salario ** 0.35)[0]
      return x ? [{ titulo: `Contratar a ${x.nombre} para ${DEPTOS[d].nombre}`, por: `${DEPTOS[d].nombre} rinde ${capacidad(c, d)} de 100. Su nivel es ${x.hab} y su especialidad, ${x.esp.toLowerCase()}.`, accion: { tipo: 'contratar', args: [x.id] }, costo: x.salario, imp: capacidad(c, d) < 25 ? 3 as const : 1 as const }] : []
    }).slice(0, 2)
  },
  talento(c) {
    const { cia } = c.m
    const l: Idea[] = []
    const presa = cia.informes.map((i) => ({ i, f: c.persona(i.f), k: c.m.carreras[i.f] })).filter(({ f, k }) => f && k && !k.retiro && !f.exclusivo && !k.rep_org && !cia.contratos.some((x) => x.f === f.id) && (cia.vetos[f.id] ?? 0) < c.m.abs && leerOferta(c, f, k, ofertaBase(c, f.id, 'desarrollo')).saldo > 0).sort((a, b) => b.i.pot[1] - a.i.pot[1])[0]
    if (presa?.f && presa.k && presa.i.pot[1] > 76) { const m = valorJusto(presa.f, presa.k, 'desarrollo', c.anio); l.push({ titulo: `Firmar a ${presa.f.name}`, por: `El informe le ve techo entre ${presa.i.pot[0]} y ${presa.i.pot[1]} (fiabilidad ${presa.i.fiab} %). Pediría unos ${dinero(m)} al mes.`, accion: { tipo: 'fichar', args: [presa.f.id, 'desarrollo'] }, costo: m * 12, imp: 2 }) }
    if (!cia.ojeos.length) {
      const M = [...c.m.mercados].sort((a, b) => b.interes * Math.sqrt(b.pob) - a.interes * Math.sqrt(a.pob))[(c.anio + Math.floor(c.dia / 30)) % 6]!
      l.push({ titulo: `Buscar talento en ${M.pais}`, por: 'No hay ninguna búsqueda en marcha y en ese país hay mucha gente compitiendo.', accion: { tipo: 'ojeo', args: [M.pais, 'plaza'] }, costo: DATOS_FUENTE.plaza.costo, imp: 1 })
    }
    return l
  },
  deportivo(c) {
    const { cia } = c.m
    return cia.contratos.filter((x) => !cia.programas.some((p) => p.f === x.f)).flatMap((x) => {
      const f = c.persona(x.f), k = c.m.carreras[x.f]
      if (!f || !k || k.pot - f.nivel < 3) return []
      const t = (Object.keys(PROGRAMAS) as TipoPrograma[]).filter((y) => Object.keys(PROGRAMAS[y].sube).length).sort((a, b) => falta(k.at, b) - falta(k.at, a))[0]!
      return [{ titulo: `${PROGRAMAS[t].nombre} para ${f.name}`, por: `Es donde más margen tiene: está en nivel ${f.nivel}${x.formacion ? ' y su contrato incluye formación' : ''}.`, accion: { tipo: 'programa', args: [f.id, t, 2] }, costo: costoPrograma(t, 2), imp: x.formacion ? 3 as const : 2 as const }]
    }).slice(0, 2)
  },
  produccion(c) {
    const k = misFms(c).filter((x) => !esperaMejora(c, x) && x.prod < 88).sort((a, b) => a.prod - b.prod)[0]
    return k ? [{ titulo: `Mejorar la producción de ${k.nombre}`, por: `Está en ${Math.round(k.prod)} de 100 y subiría ${coma(gananciaMejora(c, k))}. Se nota en la nota, el público y el prestigio.`, accion: { tipo: 'mejora', args: [k.id] }, costo: costoMejora(k), imp: k.prod < 60 ? 3 : 2 }] : []
  },
  marketing(c) {
    const l: Idea[] = []
    const activas = c.m.cia.campanas.filter((x) => !x.cerrada)
    const k = misFms(c).filter((x) => { const d = proximaFecha(c, x); return d != null && d - c.dia < 60 && !activas.some((y) => y.ref === x.id) }).sort((a, b) => b.prest - a.prest)[0]
    if (k?.ed) { const ppto = Math.round((900 + k.prest * 70) / 100) * 100; l.push({ titulo: `Promocionar ${k.nombre}`, por: `La próxima jornada es en ${proximaFecha(c, k)! - c.dia} días y no hay campaña. Sube el hype de quienes compiten y el público.`, accion: { tipo: 'campana', args: ['streamers', 'evento', k.id, k.pais ?? ciudad(k.ed.ciudad).pais, ppto, 6] }, costo: ppto, imp: 2 }) }
    if (!activas.some((x) => x.objetivo === 'marca') && c.empresa.money > 60000) { const floja = misFms(c).filter((x) => x.pais).sort((x, y) => marcaDeLiga(c, x) - marcaDeLiga(c, y))[0], pais = floja?.pais ?? 'España'; l.push({ titulo: `Dar a conocer la FMS en ${pais}`, por: `Es donde menos se os conoce (${floja ? Math.round(marcaDeLiga(c, floja)) : 0} de 100). Más marca sube las visitas y lo que pagan los patrocinadores.`, accion: { tipo: 'campana', args: ['redes', 'marca', '', pais, 2500, 8] }, costo: 2500, imp: 1 }) }
    return l
  },
  negocio(c) {
    const l: Idea[] = []
    const mejor = mejorColocacion(c)
    if (mejor) { const { k, m } = mejor; l.push({ titulo: `Poner a ${m.nombre} en ${k.nombre}`, por: `Paga ${dinero(m.monto)} por jornada${m.activo ? ` y ahí funciona su ventaja: ${m.efecto.charAt(0).toLowerCase()}${m.efecto.slice(1)}` : ''}.`, accion: { tipo: 'colocar', args: [k.enlace!, m.id] }, imp: 3 }) }
    const b = esperaMarca(c) ? undefined : c.m.marcas.filter((x) => ['libre', 'rival'].includes(situacion(c, x).que) && (c.m.cia.vetos[x.id] ?? 0) < c.m.abs && encaje(c, x) >= pideMarca(c, x)).sort((x, y) => y.ppto - x.ppto)[0]
    if (b) { const s = situacion(c, b); l.push({ titulo: `Buscar el patrocinio de ${b.nombre}`, por: `La FMS encaja ${encaje(c, b)} de 100 con lo que busca${s.que === 'rival' ? `, y se la quitarías a ${nombreOrg(c, s.o)}` : ''}.`, accion: { tipo: 'marca', args: [b.id] }, imp: 3 }) }
    const posiblesOrgs = c.m.orgs.filter((o) => o.activa && estadoRelacion(c, o.id) !== 'conflicto')
    for (const o of cabeTrato(c) ? posiblesOrgs : []) {
      const t = (Object.keys(TRATOS) as TipoAlianza[]).find((x) => { const L = leerTrato(c, o, x); return !L.imposible && L.saldo > 4 })
      if (t) { l.push({ titulo: `${TRATOS[t].nombre} con ${o.nombre}`, por: `La relación está bien (${Math.round(relacionCia(c, o.id).v)}) y es probable que digan que sí.`, accion: { tipo: 'trato', args: [o.id, t] }, costo: TRATOS[t].costo, imp: 2 }); break }
    }
    const nueva = posiblesOrgs.filter((o) => (relacionCia(c, o.id).ult ?? 0) < c.m.abs - 60 && o.prest < c.m.cia.prest + 30).sort((x, y) => y.prest - x.prest)[0]
    if (nueva) l.push({ titulo: `Reunión con ${nueva.nombre}`, por: 'Cuidar la relación abre la puerta a tratos.', accion: { tipo: 'reunion', args: [nueva.id] }, costo: 600, imp: 1 })
    return l
  },
  finanzas(c) {
    const p = c.m.cia.prestamos[0]
    const fijo = gastoFijo(c).total
    return p && c.empresa.money > p.resta * 2 + fijo * 6 ? [{ titulo: `Cancelar el préstamo de ${dinero(p.total)}`, por: `Hay caja de sobra y debes ${dinero(deuda(c))}. Te ahorras parte de los intereses.`, accion: { tipo: 'prestamo', args: [p.id] }, costo: p.resta, imp: 2 }] : []
  },
  datos(c) {
    const M = [...c.m.mercados].filter((x) => x.saturacion < 25).sort((a, b) => b.interes - a.interes)[0]
    return M && !c.m.cia.campanas.some((x) => !x.cerrada && x.pais === M.pais) && c.empresa.money > 80000 ? [{ titulo: `Entrar en ${M.pais}`, por: `Interés de ${Math.round(M.interes)} y pocos eventos este mes: buen momento para darse a conocer.`, accion: { tipo: 'campana', args: ['internacional', 'marca', '', M.pais, 3500, 8] }, costo: 3500, imp: 1 }] : []
  },
}
const falta = (at: Record<Atributo, number>, t: TipoPrograma): number => { const s = Object.keys(PROGRAMAS[t].sube) as Atributo[]; return s.reduce((a, x) => a + (100 - at[x]), 0) / s.length }

const clave = (a: Accion): string => `${a.tipo}:${a.args.slice(0, 3).join(',')}`
/** Cada mes se revisan las propuestas. Con «delega», el departamento actúa dentro de lo que le toca gastar; si `actua` es falso solo se actualiza la lista. */
export function mesConsejo(c: Ctx, actua = true): void {
  const { cia } = c.m
  cia.recs = []
  cia.descartadas = cia.descartadas.slice(-40)
  for (const d of LISTA_DEPTOS) {
    const { modo, prioridad } = cia.deptos[d]
    const hay = d === 'ejecutivo' || cia.personal.some((e) => e.depto === d)
    if (modo === 'manual' || !hay) continue
    const ideas = PROPONE[d](c).filter((x) => !cia.descartadas.includes(clave(x.accion))).slice(0, prioridad)
    if (modo === 'delega' && !actua) continue
    if (modo === 'delega') { for (const x of ideas) delegar(c, d, x, prioridad); continue }
    for (const x of ideas) cia.recs.push({ ...x, id: clave(x.accion), depto: d, conf: Math.round(lim(42 + capacidad(c, d) * 0.55)) })
  }
  cia.recs.sort((a, b) => b.imp * 10 + cia.deptos[b.depto].prioridad * 4 - a.imp * 10 - cia.deptos[a.depto].prioridad * 4)
  // varios departamentos pueden pedir campaña a la vez: solo se proponen las que caben
  let libres = campanasLibres(c)
  cia.recs = cia.recs.filter((r) => r.accion.tipo !== 'campana' || libres-- > 0).slice(0, 9)
}
function delegar(c: Ctx, d: Depto, x: Idea, prioridad: number): void {
  const tope = c.empresa.infinite ? Infinity : c.empresa.money * 0.03 * prioridad
  if ((x.costo ?? 0) > tope || !prob(c.m, 0.4 + capacidad(c, d) / 170)) return
  const r = ejecutar(c, x.accion)
  noticia(c, 'empresa', 1, `${DEPTOS[d].nombre} decide por su cuenta: ${x.titulo.charAt(0).toLowerCase()}${x.titulo.slice(1)}. ${r.txt}`)
}
export function aceptar(c: Ctx, id: string): Resultado {
  const x = c.m.cia.recs.find((r) => r.id === id)
  if (!x) return fallo('Esa propuesta ya no está.')
  c.m.cia.recs = c.m.cia.recs.filter((r) => r !== x)
  const r = ejecutar(c, x.accion)
  // al colocar una marca cambian los huecos: se mira qué queda por poner
  if (r.ok && x.accion.tipo === 'colocar') mesConsejo(c, false)
  return r
}
/** Última llamada antes de la primera jornada: si Negocio trabaja por su cuenta, llena los huecos libres. Después ya no se puede. */
export function cerrarPretemporada(c: Ctx): void {
  const { cia } = c.m
  if (cia.deptos.negocio.modo === 'delega' && cia.personal.some((e) => e.depto === 'negocio')) {
    for (let x = mejorColocacion(c); x; x = mejorColocacion(c)) {
      const r = c.fms.colocar(x.k.enlace!, x.hueco, x.m.id)
      if (!r.ok) break
      noticia(c, 'empresa', 1, r.txt)
    }
  }
  cia.recs = cia.recs.filter((r) => r.accion.tipo !== 'colocar')
}
export function descartar(c: Ctx, id: string): Resultado {
  c.m.cia.recs = c.m.cia.recs.filter((r) => r.id !== id)
  c.m.cia.descartadas.push(id)
  return bien('Descartada. No la volverán a proponer en un tiempo.')
}
export const firmante = (c: Ctx, id: string): string => nombreDe(c, id)
