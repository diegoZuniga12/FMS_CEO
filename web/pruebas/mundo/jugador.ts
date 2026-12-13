import type { Partida } from './apoyo'

/** Alguien que juega con la compañía sin saber nada especial: acepta consejos, firma lo que le llega y mejora la producción de sus ligas. */
export async function jugador(p: Partida): Promise<{ turno: () => void; pretemporada: () => void; fallos: string[] }> {
  const consejo = await import('../../src/mundo/consejo'), { mejorarProduccion, misFms, costoMejora, esperaMejora } = await import('../../src/mundo/ligas')
  const { responderPropuesta } = await import('../../src/mundo/compania')
  const { ofrecer, ofertaBase } = await import('../../src/mundo/contratos'), { enviarOjeo } = await import('../../src/mundo/desarrollo')
  const { mejorColocacion } = await import('../../src/mundo/patrocinios')
  const fallos: string[] = []
  const turno = (): void => {
    const c = p.ctx(), { cia } = c.m
    for (const r of [...cia.recs]) if ((r.costo ?? 0) < c.empresa.money * 0.12) { const x = consejo.aceptar(c, r.id); if (!x.ok) fallos.push(`${r.titulo}: ${x.txt}`) }
    for (const q of [...cia.bandeja]) responderPropuesta(c, q.id, q.tipo !== 'tanteo')
    if (cia.contratos.length < 5) {
      const [i] = cia.informes.filter((x) => !cia.contratos.some((y) => y.f === x.f) && c.persona(x.f) && !c.m.carreras[x.f]!.retiro)
      if (i) { const o = ofertaBase(c, i.f, 'desarrollo'), r = ofrecer(c, i.f, o); if (r.r === 'contra' && r.contra) ofrecer(c, i.f, r.contra) } else if (!cia.ojeos.length) enviarOjeo(c, 'España', 'plaza')
    }
    for (const k of misFms(c)) if (k.prod < 80 && !esperaMejora(c, k) && costoMejora(k) < c.empresa.money * 0.08) { const r = mejorarProduccion(c, k.id); if (!r.ok) fallos.push(`${k.nombre}: ${r.txt}`) }
  }
  /** Antes de empezar llena los huecos de patrocinio con lo mejor que haya. */
  const pretemporada = (): void => {
    const c = p.ctx()
    for (let x = mejorColocacion(c); x; x = mejorColocacion(c)) { const r = c.fms.colocar(x.k.enlace!, x.hueco, x.m.id); if (!r.ok) { fallos.push(r.txt); break } }
  }
  return { turno, pretemporada, fallos }
}
