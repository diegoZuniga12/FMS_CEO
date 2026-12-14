import { lim, media, mezclar } from './azar'
import { firmarTrato, mejorarRelacion, mesAlianzas } from './alianzas'
import { mesConsejo } from './consejo'
import { mesContratos, renovar, venderContrato } from './contratos'
import { informar, semanaOjeo, semanaProgramas } from './desarrollo'
import { balance, cobrar, pagar } from './finanzas'
import { anioProduccion, misFms } from './ligas'
import { mesMarca, marcaEn, semanaMarketing } from './marketing'
import { activos, bien, dinero, esElite, fallo, hito, hoy, nombreOrg, noticia, org } from './nucleo'
import { mesObjetivos, revisarObjetivos } from './objetivos'
import { anioMarcas, mesMarcas } from './patrocinios'
import { puestoFms } from './fms'
import { responderPermiso } from './permisos'
import { semanaSalidas } from './salidas'
import { mesPersonal, semanaPersonal } from './personal'
import { moverHype, premiar } from './registro'
import type { Ctx, Propuesta, Resultado, TipoAlianza } from './tipos'

/** El reloj de tu compañía: qué se mueve cada día, cada semana, cada mes y cada año. */
export function diaCompania(c: Ctx): void {
  const { cia } = c.m
  if (cia.bandeja.some((p) => p.vence <= hoy(c))) {
    for (const p of cia.bandeja.filter((x) => x.vence <= hoy(c))) if (p.tipo === 'alianza') mejorarRelacion(c, String(p.d.o), -2, 'No contestaste a su propuesta')
    cia.bandeja = cia.bandeja.filter((p) => p.vence > hoy(c))
  }
}
/** Primer día: ya hay gente buscando trabajo, metas por cumplir, propuestas y unos cuantos nombres apuntados. */
export function abrirCompania(c: Ctx): void {
  mesPersonal(c)
  const apuntados = activos(c).filter(({ f, k }) => f.fama < 62 && k.pot - f.nivel > 6 && !f.exclusivo && !k.rep_org)
  for (const { f } of mezclar(c.m, apuntados).slice(0, 4)) informar(c, f.id, 'contacto')
  mesObjetivos(c)
  mesConsejo(c)
}
export function semanaCompania(c: Ctx): void {
  semanaProgramas(c)
  semanaSalidas(c)
  semanaOjeo(c)
  semanaMarketing(c)
  semanaPersonal(c)
  revisarObjetivos(c)
}
export function mesCompania(c: Ctx): void {
  nominas(c)
  mesContratos(c)
  mesMarcas(c)
  mesAlianzas(c)
  mesMarca(c)
  mesPersonal(c)
  mesPrestigio(c)
  mesObjetivos(c)
  mesConsejo(c)
}
function nominas(c: Ctx): void {
  const { cia } = c.m
  pagar(c, 'salarios', cia.personal.reduce((a, e) => a + e.salario / 12, 0))
  for (const p of cia.prestamos) { const cuota = Math.min(p.cuota, p.resta); pagar(c, 'deuda', cuota); p.resta -= cuota }
  cia.prestamos = cia.prestamos.filter((p) => p.resta > 0)
  if (!c.empresa.infinite && c.empresa.money < 0) {
    for (const e of cia.personal) e.mot = lim(e.mot - 8)
    cia.perfil.fiab = lim(cia.perfil.fiab - 2)
    noticia(c, 'crisis', 2, `${c.empresa.name} está en números rojos: el equipo cobra tarde y las marcas se ponen nerviosas.`)
  }
}

/* ---------- prestigio y fama de la compañía ---------- */
export interface ParteReputacion { txt: string; v: number }
/** De dónde sale el prestigio de la compañía. La suma es hacia donde tiende. */
export function partesPrestigio(c: Ctx): ParteReputacion[] {
  const { cia } = c.m
  const ligas = misFms(c), cima = ligas.filter(esElite), base = ligas.filter((k) => !esElite(k)).map((k) => k.prest)
  const talento = cia.contratos.map((x) => c.persona(x.f)?.fama ?? 0).sort((a, b) => b - a).slice(0, 6)
  const marcas = Object.keys(cia.marca).map((p) => marcaEn(c, p)).sort((a, b) => b - a).slice(0, 5)
  return [
    { txt: 'Tus estrellas y tus ligas', v: lim(c.empresa.stars * 4.4 + base.length * 1.1, 0, 29) }, { txt: 'La reputación ganada en las ligas', v: Math.min(8, Math.sqrt(Math.max(0, c.empresa.reputation) / 1200) * 7) }, { txt: 'El prestigio de tus ligas', v: media(base) * 0.1 }, { txt: 'World Series e Internacional', v: cima.reduce((a, k) => a + k.prest * 0.09, 0) },
    { txt: 'La gente que representas', v: media(talento) * 0.1 * Math.min(1, talento.length / 4) + cia.perfil.cantera * 0.05 }, { txt: 'Lo conocida que es tu marca', v: media(marcas) * 0.12 * Math.min(1, marcas.length / 3) },
    { txt: 'Tu fama de cumplir', v: (cia.perfil.fiab - 45) * 0.16 }, { txt: 'Calidad de tus eventos', v: cia.perfil.prod * 0.08 }, { txt: 'Relaciones en la industria', v: Object.values(cia.rel).filter((r) => r.v > 30).length * 1.3 },
  ].map((x) => ({ ...x, v: Math.round(x.v * 10) / 10 }))
}
function mesPrestigio(c: Ctx): void {
  const { cia } = c.m, antes = puestoFms(c)
  const meta = lim(partesPrestigio(c).reduce((a, x) => a + x.v, 0), 2, 99)
  cia.prest = Math.round(lim(cia.prest + (meta - cia.prest) * (meta > cia.prest ? 0.07 : 0.035)) * 100) / 100
  const ahora = puestoFms(c)
  if (ahora < antes) noticia(c, 'empresa', ahora < 4 ? 3 : 2, ahora === 1 ? 'La FMS es la marca número uno del freestyle.' : `La FMS sube al puesto ${ahora} entre las marcas del freestyle.`)
  cia.perfil.agr = lim(cia.perfil.agr * 0.985)
  cia.perfil.fiab = lim(cia.perfil.fiab + (58 - cia.perfil.fiab) * 0.012)
  cia.perfil.cantera = lim(cia.perfil.cantera * 0.994)
}
/** Cómo te ven los demás, en una palabra. */
export function famaCompania(c: Ctx): { nombre: string; txt: string } {
  const { perfil, prest } = c.m.cia
  const l = [
    { nombre: 'Dudosa', txt: 'Has fallado demasiados compromisos: todos se lo piensan antes de firmar contigo.', v: perfil.fiab < 38 ? 100 : 0 }, { nombre: 'Agresiva', txt: 'Te llevas a gente de otros. Funciona, pero las organizaciones te miran con recelo.', v: perfil.agr > 45 ? perfil.agr + 20 : 0 },
    { nombre: 'Poderosa', txt: 'Nadie en la industria puede ignorarte.', v: prest > 72 ? prest : 0 }, { nombre: 'Cuna de talento', txt: 'La gente joven quiere crecer contigo.', v: perfil.cantera > 48 ? perfil.cantera + 12 : 0 },
    { nombre: 'Productora de élite', txt: 'Tus eventos son la referencia.', v: perfil.prod > 58 ? perfil.prod + 8 : 0 }, { nombre: 'De fiar', txt: 'Cumples lo que firmas.', v: perfil.fiab > 66 ? perfil.fiab - 6 : 0 },
    { nombre: 'Reconocida', txt: 'La industria ya sabe quién eres.', v: prest > 40 ? 2 : 0 },
    { nombre: 'Por descubrir', txt: 'Todavía estás construyendo tu nombre.', v: 1 },
  ]
  return l.sort((a, b) => b.v - a.v)[0]!
}

/* ---------- la bandeja ---------- */
const RESPUESTAS: Record<string, (c: Ctx, p: Propuesta, si: boolean) => Resultado> = {
  alianza(c, p, si) {
    const o = org(c.m, String(p.d.o))
    if (!o?.activa) return fallo('Esa organización ya no existe.')
    if (si) return firmarTrato(c, o, p.d.trato as TipoAlianza)
    mejorarRelacion(c, o.id, -2, 'Rechazas su propuesta')
    return bien(`Le dices que no a ${o.nombre}.`)
  },
  invitacion(c, p, si) {
    const f = c.persona(String(p.d.f)), k = c.m.carreras[String(p.d.f)], x = c.m.cia.contratos.find((y) => y.id === p.d.k)
    if (!f || !k || !x) return fallo('Ya no tiene contrato contigo.')
    if (!si) { x.sat = lim(x.sat - (k.fat > 55 ? -2 : 3)); return bien(k.fat > 55 ? `${f.name} agradece el descanso.` : `${f.name} quería ir.`) }
    const monto = Number(p.d.monto)
    premiar(c, f.id, monto)
    if (x.parte < 0.1) cobrar(c, 'comisiones', monto * (0.1 - x.parte))
    k.fat = lim(k.fat + 11); k.exp = lim(k.exp + 1); x.hechas++; x.sat = lim(x.sat + 3)
    moverHype(f, 3)
    mejorarRelacion(c, String(p.d.o), 4, `Dejas actuar a ${f.name} en su evento`)
    return bien(`${f.name} actúa para ${nombreOrg(c, String(p.d.o))}. Entran ${dinero(monto * Math.max(0.1, x.parte))}.`)
  },
  permiso: responderPermiso,
  tanteo(c, p, si) {
    if (si) return venderContrato(c, p)
    const x = c.m.cia.contratos.find((y) => y.id === p.d.k), f = x && c.persona(x.f), k = x && c.m.carreras[x.f]
    if (!x || !f || !k) return fallo('Ya no tiene contrato contigo.')
    x.sat = lim(x.sat + (k.meta === 'dinero' ? -10 : k.per === 'leal' ? 6 : -3))
    return bien(`Te quedas con ${f.name}.${k.meta === 'dinero' ? ' No le ha hecho gracia perder esa oportunidad.' : ''}`)
  },
  renovacion(c, p, si) {
    if (si) return renovar(c, String(p.d.k))
    const x = c.m.cia.contratos.find((y) => y.id === p.d.k)
    if (x) { x.renueva = false; x.sat = lim(x.sat - 12) }
    return bien('No renuevas: seguirá contigo hasta que acabe el contrato.')
  },
  aumento(c, p, si) {
    const x = c.m.cia.contratos.find((y) => y.id === p.d.k), f = x && c.persona(x.f), k = x && c.m.carreras[x.f]
    if (!x || !f || !k) return fallo('Ya no tiene contrato contigo.')
    if (!si) { x.sat = lim(x.sat - 14); return bien(`${f.name} se lo toma mal.`) }
    x.mensual = Number(p.d.monto); x.sat = lim(x.sat + 16)
    hito(c, k, 'contrato', `Mejora su contrato con ${c.empresa.name}`)
    return bien(`${f.name} cobra ahora ${dinero(x.mensual)} al mes.`)
  },
}
export function responderPropuesta(c: Ctx, id: string, si: boolean): Resultado {
  const { cia } = c.m
  const p = cia.bandeja.find((x) => x.id === id)
  if (!p) return fallo('Esa propuesta ya ha caducado.')
  const r = RESPUESTAS[p.tipo]?.(c, p, si) ?? fallo('No se puede responder.')
  // si decías que sí y no ha salido por falta de dinero, la propuesta sigue en la mesa
  if (r.ok || !/no llegas|No hay dinero/.test(r.txt)) cia.bandeja = cia.bandeja.filter((x) => x !== p)
  return r
}

export function anioCompania(c: Ctx): void {
  anioMarcas(c)
  anioProduccion(c)
  const b = balance(c.m.cia.libro.filter((x) => x.a === c.anio))
  if (b.entra + b.sale > 0) noticia(c, 'empresa', 2, `Cierre de ${c.anio} en ${c.empresa.name}: entran ${dinero(b.entra)} y salen ${dinero(b.sale)}. Saldo: ${dinero(b.saldo)}.`)
  for (const x of c.m.cia.contratos) {
    const f = c.persona(x.f)
    if (x.apariciones > x.hechas && f) x.sat = lim(x.sat - 3)
    x.hechas = 0
  }
}
