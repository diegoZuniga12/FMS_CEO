<script setup lang="ts">
import { adelantarPrestamo, balanceAnio, credito, deuda, gastoFijo } from '../../mundo/finanzas'
import { dinero, dineroK } from '../../mundo/nucleo'
import type { Categoria, Ctx, Mes } from '../../mundo/tipos'
import { hacer, useMundo } from '../../vue/mundo'
import Panel from '../mundo/Panel.vue'
import { pedirDinero } from './ventanas'

const NOMBRES: Record<Categoria, string> = { patrocinios: 'Patrocinadores de tus ligas', taquilla: 'Taquilla', medios: 'Visitas y emisión', merchandising: 'Merchandising', comisiones: 'Comisiones de tu gente', prestamos: 'Préstamos recibidos', fichajes: 'Fichajes, voz, DJ y jurado', salarios: 'Sueldos del equipo', contratos: 'Gente que representas', formacion: 'Formación', ojeo: 'Búsqueda de talento', marketing: 'Marketing', eventos: 'Sedes y jurado', premios: 'Premios', viajes: 'Viajes', produccion: 'Producción', expansion: 'Proyectos nuevos', deuda: 'Cuotas de préstamos', otros: 'Otros', objetivos: 'Objetivos cumplidos' }
const MES = 'EFMAMJJASOND'
const suma = (x: Mes['in']): number => Object.values(x).reduce((a, n) => a + n, 0)
const lineas = (x: Mes['in']): { txt: string; v: number }[] => (Object.entries(x) as [Categoria, number][]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([q, n]) => ({ txt: NOMBRES[q], v: n }))

/** Cuántos meses se aguanta pagando solo lo fijo, sin que entre nada. */
function aguante(c: Ctx, fijo: number): { txt: string; mal: boolean } {
  if (c.empresa.infinite) return { txt: 'Siempre', mal: false }
  if (!fijo) return { txt: '—', mal: false }
  const n = Math.floor(Math.max(0, c.empresa.money) / fijo)
  return { txt: n > 60 ? 'Más de 5 años' : `${n} ${n === 1 ? 'mes' : 'meses'}`, mal: n < 4 }
}
const v = useMundo((c) => {
  const b = balanceAnio(c, c.anio), ant = balanceAnio(c, c.anio - 1), fijo = gastoFijo(c), K = credito(c), debe = deuda(c), dura = aguante(c, fijo.total)
  const meses = c.m.cia.libro.slice(-14), tope = Math.max(1, ...meses.flatMap((x) => [suma(x.in), suma(x.out)]))
  const cifras: [string, string, boolean][] = [['En caja', c.empresa.infinite ? '∞' : dineroK(c.empresa.money), c.empresa.money < 0], [`Saldo de ${c.anio}`, dineroK(b.saldo), b.saldo < 0], [`Saldo de ${c.anio - 1}`, ant.entra + ant.sale ? dineroK(ant.saldo) : '—', ant.saldo < 0], ['Gasto fijo al mes', dineroK(fijo.total), false], ['Sin ingresos aguantas', dura.txt, dura.mal], ['Deuda', dineroK(debe), debe > 0]]
  return {
    anio: c.anio, entra: lineas(b.in), sale: lineas(b.out), totalIn: dinero(b.entra), totalOut: dinero(b.sale), cifras,
    meses: meses.map((x, i) => ({ i, m: MES[x.m - 1], en: (suma(x.in) / tope) * 100, sa: (suma(x.out) / tope) * 100, t: `Entra ${dinero(suma(x.in))}, sale ${dinero(suma(x.out))}` })),
    prestamos: c.m.cia.prestamos, max: dinero(K.max), interes: (K.interes * 100).toFixed(1).replace('.', ','),
  }
})
</script>

<template>
  <div class="mu-cifras banda"><div v-for="[t, n, mal] in v.cifras" :key="t"><small>{{ t }}</small><b :class="{ 'mu-mal': mal }">{{ n }}</b></div></div>
  <div class="mu-cols c3">
    <div class="mu-pila">
      <Panel titulo="Mes a mes" nota="Verde, lo que entra. Rojo, lo que sale">
        <div v-if="v.meses.length" class="mu-meses" style="margin-top:8px"><div v-for="x in v.meses" :key="x.i" :title="x.t"><span class="en"><i :style="`height:${x.en}%`"></i></span><span class="sa"><i :style="`height:${x.sa}%`"></i></span><small>{{ x.m }}</small></div></div>
        <p v-else class="mu-vacio">Sin movimientos todavía. Aquí sale todo: lo que dejan y cuestan tus ligas y lo que gasta la compañía.</p>
      </Panel>
      <Panel titulo="Préstamos" :nota="`Hasta ${v.max} al ${v.interes} %`">
        <template #lado><button class="btn small" @click="pedirDinero()">Pedir préstamo</button></template>
        <div v-for="p in v.prestamos" :key="p.id" class="mu-fila"><div class="mu-t"><b>Quedan {{ dinero(p.resta) }}</b><small>Cuota de {{ dinero(p.cuota) }} al mes</small></div><button class="btn small" @click="hacer((c) => adelantarPrestamo(c, p.id))">Pagarlo ya</button></div>
        <p v-if="!v.prestamos.length" class="mu-vacio">No debes nada.</p>
      </Panel>
    </div>
    <Panel :titulo="`Sale en ${v.anio}`" :nota="v.totalOut"><div class="mu-razones"><div v-for="x in v.sale" :key="x.txt"><span>{{ x.txt }}</span><b>{{ dinero(x.v) }}</b></div></div><p v-if="!v.sale.length" class="mu-vacio">Nada todavía.</p></Panel>
    <Panel :titulo="`Entra en ${v.anio}`" :nota="v.totalIn"><div class="mu-razones"><div v-for="x in v.entra" :key="x.txt"><span>{{ x.txt }}</span><b>{{ dinero(x.v) }}</b></div></div><p v-if="!v.entra.length" class="mu-vacio">Nada todavía.</p></Panel>
  </div>
</template>
