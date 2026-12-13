import { campana, entre, lim, prob } from './azar'
import { alcanza, cobrar, pagar } from './finanzas'
import { bien, conTrato, dinero, edad, fallo, hito, hoy, masDias, nombreOrg, noticia, org } from './nucleo'
import { CONTRATOS } from './parametros'
import { capacidad } from './personal'
import type { Carrera, Contrato, Ctx, Persona, Propuesta, Resultado, TipoContrato } from './tipos'

/** Patrocinar y representar freestylers. Cada cual negocia según cómo es y lo que le ofreces. */
export interface Oferta { tipo: TipoContrato; meses: number; mensual: number; parte: number; apariciones: number; formacion: boolean; promo: boolean; objetivo?: number }

/** Lo que el mercado considera justo al mes. */
export function valorJusto(f: Persona, k: Carrera, tipo: TipoContrato, anio: number): number {
  const promesa = edad(k, anio) <= 22 ? Math.max(0, f.nivel - 58) * 6 : 0
  return Math.round(((70 + (f.fama / 100) ** 3.7 * 2700 + promesa) * CONTRATOS[tipo].mensual) / 10) * 10
}
export function ofertaBase(c: Ctx, id: string, tipo: TipoContrato): Oferta {
  const f = c.persona(id)!, k = c.m.carreras[id]!
  const t = CONTRATOS[tipo]
  return { tipo, meses: tipo === 'desarrollo' ? 24 : tipo === 'evento' ? 3 : 12, mensual: valorJusto(f, k, tipo, c.anio), parte: t.parte, apariciones: t.apariciones, formacion: t.formacion, promo: t.promo }
}
export const rescateDe = (f: Persona): number => Math.round((1500 + (f.fama / 100) ** 3.5 * 26000) / 100) * 100

export interface Lectura { saldo: number; razones: { txt: string; v: number }[]; imposible?: string }
/** Cómo ve tu oferta: se enseña tal cual, para que sepas qué mover. */
export function leerOferta(c: Ctx, f: Persona, k: Carrera, o: Oferta): Lectura {
  const { cia } = c.m
  const t = CONTRATOS[o.tipo]
  if (k.retiro) return { saldo: -99, razones: [], imposible: 'Ya no compite.' }
  if (cia.contratos.some((x) => x.f === f.id)) return { saldo: -99, razones: [], imposible: 'Ya tiene contrato contigo.' }
  if (f.exclusivo) return { saldo: -99, razones: [], imposible: `Está en exclusiva con ${nombreOrg(c, f.exclusivo.org)} hasta ${f.exclusivo.hasta}.` }
  if ((cia.vetos[f.id] ?? 0) > hoy(c)) return { saldo: -99, razones: [], imposible: 'No quiere volver a hablar por ahora.' }
  const justo = valorJusto(f, k, o.tipo, c.anio)
  const joven = edad(k, c.anio) <= 22
  const talla = f.fama * 0.55 + f.nivel * 0.2 - 22
  const razones = [
    { txt: o.mensual >= justo ? 'Buen dinero' : 'Poco dinero', v: lim(((o.mensual - justo) / Math.max(60, justo)) * (k.meta === 'dinero' ? 46 : 30), -34, 30) },
    { txt: cia.prest >= talla ? 'Tu compañía le da nombre' : 'Tu compañía se le queda pequeña', v: lim((cia.prest - talla) * 0.42, -26, 14) },
    { txt: cia.perfil.fiab >= 55 ? 'Tienes fama de cumplir' : 'No tienes fama de cumplir', v: (cia.perfil.fiab - 55) * 0.28 },
    { txt: 'La exclusividad le ata', v: t.excl ? (k.per === 'rebelde' ? -16 : k.per === 'leal' ? -2 : -8) : 0 },
    { txt: 'Comisión alta', v: -Math.max(0, o.parte - 0.15) * 70 }, { txt: 'Comisión baja', v: Math.max(0, 0.15 - o.parte) * 45 },
    { txt: 'Le ofreces formación', v: o.formacion ? (joven ? 11 + cia.perfil.cantera * 0.1 : 2) : 0 }, { txt: k.per === 'purista' ? 'No le va la promoción' : 'Le ofreces promoción', v: o.promo ? (k.per === 'mediatico' ? 9 : k.per === 'purista' ? -4 : 3) : 0 },
    { txt: 'Muchas apariciones obligatorias', v: -Math.max(0, o.apariciones - 2) * 4 }, { txt: 'Contrato muy largo', v: o.meses > 24 && k.per !== 'leal' ? -(o.meses - 24) * 0.5 : 0 },
    { txt: 'Estabilidad', v: o.meses >= 18 && (joven || k.per === 'leal') ? 5 : 0 }, { txt: 'Ya le representa otra agencia', v: k.rep_org ? -12 : 0 },
    { txt: capacidad(c, 'talento') >= 30 ? 'Buen equipo de talento' : 'Casi no tienes equipo de talento', v: (capacidad(c, 'talento') - 30) * 0.14 },
  ].map((r) => ({ ...r, v: Math.round(r.v * 10) / 10 })).filter((r) => Math.abs(r.v) >= 0.5)
  return { saldo: 2 + razones.reduce((a, r) => a + r.v, 0), razones: razones.sort((a, b) => Math.abs(b.v) - Math.abs(a.v)) }
}

export interface Negociacion extends Resultado { r: 'acepta' | 'contra' | 'no'; contra?: Oferta }
export function ofrecer(c: Ctx, id: string, o: Oferta): Negociacion {
  const f = c.persona(id), k = c.m.carreras[id]
  if (!f || !k) return { ok: false, r: 'no', txt: 'No se encuentra a esa persona.' }
  if (!Number.isFinite(o.mensual) || o.mensual < 0 || o.meses < 1 || o.meses > 60 || o.parte < 0 || o.parte > 0.5) return { ok: false, r: 'no', txt: 'La oferta no es válida.' }
  const L = leerOferta(c, f, k, o)
  if (L.imposible) return { ok: false, r: 'no', txt: L.imposible }
  const rescate = k.rep_org ? rescateDe(f) : 0
  if (!alcanza(c, o.mensual * 3 + rescate)) return { ok: false, r: 'no', txt: `Necesitas ${dinero(o.mensual * 3 + rescate)} en caja para firmar${rescate ? ' (incluye el rescate de su agencia)' : ''}.` }
  const saldo = L.saldo + campana(c.m) * 4
  if (saldo >= 0) { firmar(c, f, k, o, rescate); return { ok: true, r: 'acepta', txt: `${f.name} firma contigo: ${CONTRATOS[o.tipo].nombre.toLowerCase()}, ${o.meses} meses.` } }
  const peor = L.razones.find((r) => r.v < 0)?.txt.toLowerCase() ?? 'no le convence'
  if (saldo < -20) { c.m.cia.vetos[id] = masDias(c, 90); return { ok: false, r: 'no', txt: `${f.name} dice que no: ${peor}. No querrá volver a hablar en unos meses.` } }
  const contra: Oferta = { ...o, mensual: Math.round((Math.max(o.mensual, 60) * (1.12 + -saldo / 60)) / 10) * 10, parte: Math.max(0, Math.round((o.parte - (saldo < -10 ? 0.05 : 0)) * 100) / 100) }
  return { ok: false, r: 'contra', contra, txt: `${f.name} se lo piensa (${peor}) y pide ${dinero(contra.mensual)} al mes${contra.parte < o.parte ? ` y bajar la comisión al ${Math.round(contra.parte * 100)} %` : ''}.` }
}
function firmar(c: Ctx, f: Persona, k: Carrera, o: Oferta, rescate: number): void {
  const { cia } = c.m
  const t = CONTRATOS[o.tipo]
  if (k.rep_org) {
    const agencia = org(c.m, k.rep_org.org)
    pagar(c, 'contratos', rescate)
    cia.perfil.agr = lim(cia.perfil.agr + 5)
    if (agencia) { agencia.caja += rescate; agencia.talento = agencia.talento.filter((x) => x !== f.id); enfadar(c, agencia.id, 14, `Le quitaste a ${f.name}`); noticia(c, 'fichaje', 2, `${c.empresa.name} le quita a ${f.name} a ${agencia.nombre} pagando ${dinero(rescate)}.`, { f: f.id, o: agencia.id }) }
    k.rep_org = undefined
  }
  const abs = hoy(c)
  cia.contratos.push({ id: c.nuevoId('k'), f: f.id, tipo: o.tipo, desde: abs, hasta: abs + Math.round(o.meses * 30.5), mensual: Math.round(o.mensual), excl: t.excl, parte: o.parte, apariciones: o.apariciones, hechas: 0, formacion: o.formacion, promo: o.promo, objetivo: o.objetivo ? { nivel: o.objetivo } : undefined, rescision: Math.round(o.mensual * o.meses * 0.4), renueva: true, sat: 68, invertido: Math.round(o.mensual), ganado: 0 })
  pagar(c, 'contratos', o.mensual)
  f.patrocinado = true
  hito(c, k, 'contrato', `Firma con ${c.empresa.name}: ${t.nombre.toLowerCase()}`)
  noticia(c, 'fichaje', f.fama > 82 ? 3 : 2, `${f.name} firma con ${c.empresa.name} (${t.nombre.toLowerCase()}).`, { f: f.id })
  cia.hitos.push({ abs, txt: `Firma ${f.name}` })
}
export function enfadar(c: Ctx, idOrg: string, cuanto: number, txt: string): void {
  const r = c.m.cia.rel[idOrg]
  if (!r) return
  r.v = lim(r.v - cuanto, -100, 100); r.conf = lim(r.conf - cuanto * 0.6)
  r.hist.push({ abs: hoy(c), txt, d: -Math.round(cuanto) })
  if (r.hist.length > 30) r.hist.shift()
}
const soltar = (c: Ctx, x: Contrato): void => { c.m.cia.contratos = c.m.cia.contratos.filter((y) => y !== x); const f = c.persona(x.f); if (f) f.patrocinado = undefined; c.m.cia.programas = c.m.cia.programas.filter((p) => p.f !== x.f) }

export const costoRescindir = (c: Ctx, x: Contrato): number => Math.round(Math.min(x.rescision, Math.max(0, (x.hasta - hoy(c)) / 30.5) * x.mensual * 0.5))
export function rescindir(c: Ctx, id: string): Resultado {
  const x = c.m.cia.contratos.find((y) => y.id === id)
  if (!x) return fallo('Ese contrato ya no existe.')
  const costo = costoRescindir(c, x)
  const f = c.persona(x.f)
  pagar(c, 'contratos', costo)
  c.m.cia.perfil.fiab = lim(c.m.cia.perfil.fiab - 4)
  c.m.cia.vetos[x.f] = masDias(c, 240)
  soltar(c, x)
  return bien(`Rompes con ${f?.name ?? '—'} y pagas ${dinero(costo)}. Tu fama de cumplir se resiente.`)
}
export const renovacion = (c: Ctx, x: Contrato): Oferta | null => {
  const f = c.persona(x.f), k = c.m.carreras[x.f]
  return f && k ? { tipo: x.tipo, meses: 12, mensual: Math.max(x.mensual, valorJusto(f, k, x.tipo, c.anio)), parte: x.parte, apariciones: x.apariciones, formacion: x.formacion, promo: x.promo } : null
}
export function renovar(c: Ctx, id: string): Resultado {
  const x = c.m.cia.contratos.find((y) => y.id === id)
  const o = x && renovacion(c, x), f = x && c.persona(x.f)
  if (!x || !o || !f) return fallo('Ese contrato ya no existe.')
  if (!prob(c.m, lim(0.25 + x.sat / 100, 0.1, 0.98))) { x.renueva = false; x.sat = lim(x.sat - 5); return fallo(`${f.name} prefiere no renovar: no termina de estar a gusto.`) }
  Object.assign(x, { hasta: Math.max(x.hasta, hoy(c)) + 366, mensual: o.mensual, rescision: Math.round(o.mensual * 5), renueva: true })
  return bien(`${f.name} renueva un año más por ${dinero(o.mensual)} al mes.`)
}

/* ---------- cada mes ---------- */
export function mesContratos(c: Ctx): void {
  const { cia } = c.m
  for (const x of [...cia.contratos]) {
    const f = c.persona(x.f), k = c.m.carreras[x.f]
    if (!f || !k || k.retiro) { soltar(c, x); continue }
    pagar(c, 'contratos', x.mensual)
    x.invertido += x.mensual
    // lo que sale por bolos, marcas propias e imagen
    const bolos = (f.fama / 100) ** 3 * 5200 * x.parte * entre(c.m, 0.6, 1.4) * (x.promo ? 1.15 : 1)
    cobrar(c, 'comisiones', bolos)
    x.ganado += Math.round(bolos)
    const justo = valorJusto(f, k, x.tipo, c.anio)
    const formado = !x.formacion || cia.programas.some((p) => p.f === x.f) ? 0.8 : -1.6
    x.sat = lim(x.sat + lim((x.mensual / Math.max(60, justo) - 1) * 5, -3.5, 2) + formado + (k.t.racha > 1 ? 0.8 : -0.2) + (capacidad(c, 'talento') - 40) * 0.025 + campana(c.m))
    vigilar(c, x, f, justo)
  }
}
export function proponer(c: Ctx, p: Omit<Propuesta, 'id' | 'abs' | 'vence'>, dias = 28): void {
  const { cia } = c.m
  if (cia.bandeja.length >= 14) return
  cia.bandeja.unshift({ ...p, id: c.nuevoId('p'), abs: hoy(c), vence: hoy(c) + dias })
}
const pendiente = (c: Ctx, tipo: Propuesta['tipo'], k: string): boolean => c.m.cia.bandeja.some((p) => p.tipo === tipo && p.d.k === k)
function vigilar(c: Ctx, x: Contrato, f: Persona, justo: number): void {
  const queda = x.hasta - hoy(c)
  if (queda <= 0) {
    const nivel = x.objetivo?.nivel
    if (nivel && f.nivel >= nivel) { c.m.cia.perfil.cantera = lim(c.m.cia.perfil.cantera + 5); noticia(c, 'empresa', 2, `${f.name} cumple el objetivo que le marcó ${c.empresa.name}.`, { f: f.id }) }
    soltar(c, x)
    c.m.cia.perfil.fiab = lim(c.m.cia.perfil.fiab + 1.5)
    noticia(c, 'fichaje', f.fama > 80 ? 2 : 1, `Termina el contrato entre ${f.name} y ${c.empresa.name}.`, { f: f.id })
    return
  }
  if (x.sat < 20 && !x.excl && prob(c.m, 0.3)) { soltar(c, x); c.m.cia.perfil.fiab = lim(c.m.cia.perfil.fiab - 3); noticia(c, 'fichaje', 2, `${f.name} rompe con ${c.empresa.name}: no estaba a gusto.`, { f: f.id }); return }
  if (queda < 75 && x.renueva && x.tipo !== 'evento' && !pendiente(c, 'renovacion', x.id)) { const o = renovacion(c, x)!; proponer(c, { tipo: 'renovacion', titulo: `Renovar a ${f.name}`, txt: `Su contrato acaba en unas semanas. Pide ${dinero(o.mensual)} al mes por un año más. Está ${x.sat > 65 ? 'a gusto' : x.sat > 40 ? 'normal' : 'a disgusto'}.`, d: { k: x.id, f: f.id } }, 60) }
  else if (justo > x.mensual * 1.6 && queda > 120 && prob(c.m, 0.16) && !pendiente(c, 'aumento', x.id)) proponer(c, { tipo: 'aumento', titulo: `${f.name} pide un aumento`, txt: `Ha crecido mucho desde que firmasteis. Quiere pasar de ${dinero(x.mensual)} a ${dinero((x.mensual + justo) / 2)} al mes.`, d: { k: x.id, f: f.id, monto: Math.round((x.mensual + justo) / 2) } })
  else if (f.fama > 66 && prob(c.m, 0.018)) tantear(c, x, f)
}
/** Otra organización quiere llevarse a uno de los tuyos. */
function tantear(c: Ctx, x: Contrato, f: Persona): void {
  const o = c.m.orgs.filter((y) => y.activa && y.caja > 60000 && !conTrato(c.m, y.id, 'exclusiva') && (c.m.cia.rel[y.id]?.v ?? 0) < 45).sort((a, b) => b.caja - a.caja)[Math.floor(entre(c.m, 0, 5))]
  if (!o || pendiente(c, 'tanteo', x.id)) return
  const monto = Math.round((rescateDe(f) * entre(c.m, 0.9, 1.6)) / 100) * 100
  proponer(c, { tipo: 'tanteo', titulo: `${o.nombre} quiere a ${f.name}`, txt: `Te pagan ${dinero(monto)} por liberar su contrato. Si dices que no, ${f.name} lo sabrá.`, d: { k: x.id, f: f.id, o: o.id, monto } })
}
export function venderContrato(c: Ctx, p: Propuesta): Resultado {
  const x = c.m.cia.contratos.find((y) => y.id === p.d.k), o = org(c.m, String(p.d.o)), monto = Number(p.d.monto)
  const f = x && c.persona(x.f), k = x && c.m.carreras[x.f]
  if (!x || !o?.activa || !f || !k) return fallo('La oferta ya no sigue en pie.')
  cobrar(c, 'comisiones', monto)
  o.caja -= monto
  soltar(c, x)
  k.rep_org = { org: o.id, hasta: c.anio + 2, excl: false }
  o.talento.push(f.id)
  noticia(c, 'fichaje', 2, `${o.nombre} paga ${dinero(monto)} a ${c.empresa.name} por ${f.name}.`, { f: f.id, o: o.id })
  return bien(`${f.name} se va a ${o.nombre}. Entran ${dinero(monto)}.`)
}
