<script setup lang="ts">
import { cuentasDe, empujes, marcaDeLiga, publicoNoche, rivalesDe, type Empuje } from '../../mundo/fms'
import { costoMejora, esperaMejora, gananciaMejora, mejorarProduccion, misFms, proximaFecha } from '../../mundo/ligas'
import { coma, dinero, dineroK, esElite, fecha } from '../../mundo/nucleo'
import { mercado } from '../../mundo/publico'
import type { Competencia, Ctx } from '../../mundo/tipos'
import { openSponsorSlot } from '../../pantallas/economia/patrocinadores.js'
import { goto } from '../../pantallas/nucleo/interfaz.js'
import { temporada } from '../../vue/juego'
import { hacer, useMundo } from '../../vue/mundo'
import LogoLiga from '../comunes/LogoLiga.vue'
import { estadosElite } from '../liga/elite'
import Categoria from '../mundo/Categoria.vue'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'
import { verCompetencia } from '../mundo/ventanas'
import { CIMA, elegida, LIGAS_PAIS, porciento } from './paises'
import { nuevaCampana } from './ventanas'

/** Un país por dentro: lo que la compañía mueve en su liga, sus patrocinadores, sus cuentas y contra quién compite. */
const TOPE_PRODUCCION = 96
const TODAS = [...CIMA, ...LIGAS_PAIS]
/** La liga del Caribe no es un país: sin activar, se mira su mercado más grande. */
const MERCADO_DE: Record<string, string> = { fms_caribe: 'República Dominicana' }

const razones = (e: Empuje): string => e.partes.slice(0, 2).map((p) => p.txt).join('. ') || 'Todavía nada la mueve'
const detalle = (e: Empuje, puntos = false): string => e.partes.map((p) => `${p.txt}: ${puntos ? coma(p.v) : porciento(p.v)}`).join('\n')
const puntos = (n: number): string => (n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}` : 'Sin cambio')

interface Efecto { t: string; n: string; bien: boolean; por: string; todo: string }
function mueve(c: Ctx, k: Competencia): Efecto[] {
  const e = empujes(c, k), esLiga = c.fms.marcas(k.enlace!).length > 0, hype = Math.round(e.hype.v)
  const una = (t: string, x: Empuje, menosEsMejor = false): Efecto => ({ t, n: porciento(x.v), bien: menosEsMejor ? x.v <= 0 : x.v >= 0, por: razones(x), todo: detalle(x) })
  return [
    una('Taquilla', e.taquilla), una('Visitas', e.visitas), ...(esLiga ? [una('Lo que pagan las marcas', e.patrocinio)] : []), una('Coste de cada fecha', e.produccion, true),
    ...(esLiga ? [{ t: 'Hype de salida', n: puntos(hype), bien: hype >= 0, por: razones(e.hype), todo: detalle(e.hype, true) }] : []),
  ]
}
function cuentas(c: Ctx, k: Competencia) {
  const x = cuentasDe(c, k)
  const l: [string, number][] = [['Taquilla', x.taquilla], ['Visitas', x.visitas], ['Patrocinadores', x.patrocinio], ['Merchandising', x.merch], ['Fichajes, voz, DJ y jurado', -x.fichajes], ['Producción', -x.produccion]]
  return { lineas: l.filter(([, n]) => n).map(([t, n]) => ({ t, n: dinero(n), mal: n < 0 })), saldo: dinero(x.saldo), rojo: x.saldo < 0 }
}
function momento(c: Ctx, k: Competencia): string {
  const prox = proximaFecha(c, k)
  if (prox != null) return `Próxima fecha, ${fecha(prox)}`
  if (k.ed?.fin && k.ed.a === c.anio) return 'Temporada terminada'
  return c.fms.pretemporada ? 'En pretemporada' : 'Sin fechas todavía'
}
function activa(c: Ctx, k: Competencia) {
  const espera = esperaMejora(c, k), lleno = k.prod > TOPE_PRODUCCION, hype = c.fms.hype(k.enlace!), noche = publicoNoche(k)
  const cifras: [string, string][] = [['Prestigio', String(Math.round(k.prest))], ['Popularidad', String(Math.round(k.pop))], ['Producción', String(Math.round(k.prod))], ...(hype ? [['Hype', String(Math.round(hype))] as [string, string]] : []), ['Público', noche ? noche.toLocaleString('es-ES') : '—']]
  return {
    k, cifras, mueve: mueve(c, k), cuentas: cuentas(c, k), parado: espera > 0 || lleno, cuando: momento(c, k),
    boton: lleno ? 'Producción al máximo' : espera ? `Mejora en ${espera} días` : `Mejorar producción, ${dineroK(costoMejora(k))}`, ayuda: `Subiría ${coma(gananciaMejora(c, k))} puntos`,
    huecos: c.fms.marcas(k.enlace!).map((m, i) => ({ m, i, cerrado: i >= c.fms.huecos })), ofertas: c.fms.ofertas(k.enlace!).length,
  }
}
/** Todas las competencias que se juegan el mismo público, con la tuya en su sitio. */
function escena(c: Ctx, k: Competencia | undefined, pais: string | null): { x: Competencia; mia: boolean }[] {
  const otras = k ? rivalesDe(c, k) : c.m.comps.filter((x) => x.activa && !x.propia && x.pais === pais)
  return [...otras, ...(k ? [k] : [])].sort((a, b) => b.pop - a.pop).slice(0, 6).map((x) => ({ x, mia: x === k }))
}
function mirada(c: Ctx, k: Competencia | undefined, pais: string | null): [string, number][] {
  const conocen: [string, number][] = k ? [['Te conocen', marcaDeLiga(c, k)]] : []
  if (!pais) return conocen
  const M = mercado(c, pais)
  return [['Interés', M.interes], ['Saturación', M.saturacion], ...conocen]
}
function porQueNo(c: Ctx, clave: string, abiertas: number): string {
  const puerta = estadosElite(c, temporada()).find((e) => e.puerta.clave === clave)
  if (puerta) return puerta.linea
  if (!c.fms.pretemporada) return 'Podrás activarla en la próxima pretemporada.'
  if (abiertas < c.cupoLigas) return 'Tus estrellas te dejan abrirla esta temporada. Actívala en Inicio.'
  return `Con tus estrellas puedes llevar ${c.cupoLigas} ${c.cupoLigas === 1 ? 'liga' : 'ligas'}. Sube de estrella para abrir más países.`
}
const v = useMundo((c) => {
  const mias = misFms(c), clave = elegida.value || (mias.find((k) => !esElite(k)) ?? mias[0])?.enlace || LIGAS_PAIS[0]!.clave
  const l = TODAS.find((x) => x.clave === clave)!, k = mias.find((x) => x.enlace === clave), cima = CIMA.includes(l)
  const pais = cima ? null : (k?.pais ?? MERCADO_DE[clave] ?? l.pais)
  return {
    clave, l, cima, activas: new Set(mias.map((x) => x.enlace)), a: k ? activa(c, k) : null, escena: escena(c, k, pais), mirada: mirada(c, k, pais),
    donde: pais ? `Por el público de ${l.pais}` : 'Por el público mundial', cerrada: k ? '' : porQueNo(c, clave, mias.filter((x) => x.pais).length),
  }
})
const irALiga = (): void => { if (v.value.clave === CIMA[1]!.clave) goto('intl'); else goto('league', { key: v.value.clave }) }
</script>

<template>
  <div class="mu-paises" aria-label="Ligas"><button v-for="x in TODAS" :key="x.clave" type="button" :aria-pressed="x.clave === v.clave" :class="{ on: x.clave === v.clave, apagada: !v.activas.has(x.clave), cima: CIMA.includes(x) }" @click="elegida = x.clave"><LogoLiga :clave="x.clave" :tam="20" />{{ x.pais }}</button></div>

  <div class="mu-cab mu-cab-liga">
    <LogoLiga :clave="v.clave" :tam="46" />
    <div class="mu-quien"><h2>{{ v.l.nombre }} <Categoria v-if="v.a" :t="v.a.k.tier" /></h2><p>{{ v.a ? v.a.cuando : v.cerrada }}</p></div>
    <div v-if="v.a" class="mu-cifras"><div v-for="[t, n] in v.a.cifras" :key="t" :title="t === 'Público' ? 'Media por noche' : undefined"><small>{{ t }}</small><b>{{ n }}</b></div></div>
    <div v-if="v.a" class="mu-botones"><button class="btn small primary" @click="irALiga">Ir a la liga</button><button class="btn small" :disabled="v.a.parado" :title="v.a.ayuda" @click="hacer((c) => mejorarProduccion(c, v.a!.k.id))">{{ v.a.boton }}</button><button class="btn small" @click="nuevaCampana(v.a.k.id)">Promocionar</button><button class="btn small" @click="verCompetencia(v.a.k.id)">Historial</button></div>
    <button v-else class="btn small" @click="goto('dashboard')">Ir a Inicio</button>
  </div>

  <div class="mu-cols c3p">
    <Panel v-if="v.a" titulo="Lo que mueve tu compañía">
      <div v-for="x in v.a.mueve" :key="x.t" class="mu-fila una" :title="x.todo"><div class="mu-t"><b>{{ x.t }}</b><small>{{ x.por }}</small></div><span :class="['mu-num', x.n === 'Sin cambio' ? 'mu-igual' : x.bien ? 'mu-bien' : 'mu-mal']">{{ x.n }}</span></div>
    </Panel>
    <div v-if="v.a" class="mu-pila">
      <Panel titulo="Patrocinadores" :nota="v.a.huecos.length && v.a.ofertas ? `${v.a.ofertas} ${v.a.ofertas === 1 ? 'oferta' : 'ofertas'} sin colocar` : ''">
        <button v-for="h in v.a.huecos" :key="h.i" type="button" class="mu-fila una" :disabled="h.cerrado" @click="openSponsorSlot(v.clave, h.i)">
          <template v-if="h.m"><span class="mu-marca mini" :style="`background:${h.m.bg};color:${h.m.fg}`">{{ h.m.nombre.slice(0, 2) }}</span><div class="mu-t"><b>{{ h.m.nombre }}</b><small>{{ h.m.activo ? h.m.efecto : h.m.efecto ? 'Solo paga: su ventaja es para otro país' : 'Solo paga' }}</small></div><span class="mu-num">{{ dinero(h.m.monto) }}</span></template>
          <template v-else><span class="mu-marca mini vacia">+</span><div class="mu-t"><b>{{ h.cerrado ? 'Se abre la próxima temporada' : 'Hueco libre' }}</b></div></template>
        </button>
        <p v-if="!v.a.huecos.length" class="mu-vacio">El Internacional se paga con la taquilla y las visitas: las marcas están en las ligas que clasifican.</p>
      </Panel>
      <Panel titulo="Cuentas de este año">
        <template #lado><b :class="['mu-num', v.a.cuentas.rojo ? 'mu-mal' : 'mu-bien']">{{ v.a.cuentas.saldo }}</b></template>
        <div class="mu-razones"><div v-for="x in v.a.cuentas.lineas" :key="x.t"><span>{{ x.t }}</span><b :class="{ 'mu-mal': x.mal }">{{ x.n }}</b></div></div>
        <p v-if="!v.a.cuentas.lineas.length" class="mu-vacio">Sin movimientos todavía.</p>
      </Panel>
    </div>
    <Panel :titulo="v.cima ? 'Los otros grandes' : 'Quién compite aquí'" :nota="v.donde">
      <button v-for="{ x, mia } in v.escena" :key="x.id" type="button" :class="['mu-fila una', { elegida: mia }]" @click="verCompetencia(x.id)"><Categoria :t="x.tier" /><div class="mu-t"><b>{{ x.nombre }}</b></div><Medidor :v="x.pop" :tono="mia ? 'oro' : 'normal'" style="flex:0 0 110px" /></button>
      <p v-if="!v.escena.length" class="mu-vacio">Nadie más organiza eventos para este público.</p>
      <div style="margin-top:8px"><Medidor v-for="[t, n] in v.mirada" :key="t" :nombre="t" :v="n" /></div>
    </Panel>
  </div>
</template>
