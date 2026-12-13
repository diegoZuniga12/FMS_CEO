<script setup lang="ts">
import { fMatch, ldef } from '../../juego/datos/constantes.js'
import { fHome } from '../../juego/datos/estilos.js'
import { contractCost } from '../../juego/economia/contratos.js'
import { foreignLocked, isPandemic } from '../../juego/nucleo/partida.js'
import { render, toast } from '../../pantallas/nucleo/interfaz.js'
import { paginar } from '../../pantallas/pc.js'
import type { Freestyler } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import Paginador from '../comunes/Paginador.vue'
import { Texto } from '../comunes/Texto'
import { tarjetasPorPagina } from '../freestylers/medidas'
import Panel from '../mundo/Panel.vue'
import Plantilla from './Plantilla.vue'
import TarjetaFichaje from './TarjetaFichaje.vue'

const props = defineProps<{ clave: string }>()

type Orden = 'nivel' | 'fama' | 'hype' | 'salario'

const ORDENES: Record<Orden, (a: Freestyler, b: Freestyler) => number> = {
  nivel: (a, b) => b.nivel - a.nivel,
  fama: (a, b) => b.fama - a.fama,
  hype: (a, b) => (b.hype || 0) - (a.hype || 0),
  salario: (a, b) => contractCost(a, props.clave) - contractCost(b, props.clave),
}
const MARGEN_BLOQUE = 26, ALTO_OCUPADO = 382

const v = useJuego(() => {
  const { ui, freestylers } = estado()
  const fichados = temporada().leagues[props.clave]!.competitors
  const texto: string = ui[`sf_${props.clave}`] || ''
  const orden: Orden = ui[`ssort_${props.clave}`] || 'fama'
  const soloPais = foreignLocked()
  const todos: boolean = !!ui[`sall_${props.clave}`] && !soloPais
  const { countries } = ldef(props.clave) as { countries?: string[] }
  const lista = freestylers
    .filter((f) => !fichados.includes(f.id) && (todos || !countries || countries.includes(fHome(f))))
    .filter((f) => !texto || fMatch(f, texto))
    .sort(ORDENES[orden])
  const { items, ...pag } = paginar(`sign_${props.clave}`, lista, tarjetasPorPagina(ALTO_OCUPADO, MARGEN_BLOQUE), [texto, todos, orden].join('|'))
  return { texto, orden, todos, soloPais, pag, ids: (items as Freestyler[]).map((f) => f.id) }
})

function filtrar(clave: 'sf' | 'ssort' | 'sall', valor: string | boolean): void {
  estado().ui[`${clave}_${props.clave}`] = valor
  render()
}

const tituloSoloPais = isPandemic() ? 'En Pandemia no se puede fichar fuera del país de la liga' : 'Se desbloquea con la primera estrella'

function explicarSoloPais(): void {
  toast(isPandemic()
    ? 'En Pandemia no se puede viajar: solo puedes fichar a competidores del país de la liga.'
    : 'Los fichajes de otros países se desbloquean con la primera estrella de la empresa. Las exhibiciones con extranjeros sí se pueden hacer.')
}
</script>

<template>
  <div class="mu-pila">
    <Plantilla :clave="clave" />
    <Panel titulo="Elegir participantes">
      <template #lado><div class="pl-filtros">
        <input :id="`search_${clave}`" class="searchbox" placeholder="Buscar freestyler" aria-label="Buscar freestyler" :value="v.texto" @input="filtrar('sf', ($event.target as HTMLInputElement).value)">
        <div class="pl-orden" role="group" aria-label="Ordenar por"><span>Orden</span><button v-for="(_, o) in ORDENES" :key="o" type="button" :class="['seg', { on: o === v.orden }]" :aria-pressed="o === v.orden" @click="filtrar('ssort', o)">{{ o }}</button></div>
        <label v-if="v.soloPais" class="allc-off" :title="tituloSoloPais" @click="explicarSoloPais"><Texto t="🔒" /> Todos los países</label>
        <label v-else><input type="checkbox" :checked="v.todos" @change="filtrar('sall', ($event.target as HTMLInputElement).checked)"> Todos los países</label>
        <Paginador :pag="v.pag" />
      </div></template>
      <div class="pl-candidatos">
        <TarjetaFichaje v-for="id in v.ids" :id="id" :key="id" :clave="clave" />
        <p v-if="!v.ids.length" class="mu-vacio">Nadie coincide con la búsqueda.</p>
      </div>
    </Panel>
  </div>
</template>
