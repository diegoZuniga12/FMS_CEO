<script setup lang="ts">
import { balanceAnio } from '../../mundo/finanzas'
import { cuentasDe, publicoNoche, tablaMarcas } from '../../mundo/fms'
import { misFms } from '../../mundo/ligas'
import { marcaEn } from '../../mundo/marketing'
import { dineroK } from '../../mundo/nucleo'
import type { Competencia, Ctx } from '../../mundo/tipos'
import { temporada } from '../../vue/juego'
import { useMundo } from '../../vue/mundo'
import LogoLiga from '../comunes/LogoLiga.vue'
import { estadosElite } from '../liga/elite'
import TarjetaElite from '../liga/TarjetaElite.vue'
import Categoria from '../mundo/Categoria.vue'
import Escudo from '../mundo/Escudo.vue'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'
import { verOrganizacion } from '../mundo/ventanas'
import { LIGAS_PAIS, verPais, type LigaPais } from './paises'

/** La FMS de un vistazo: la cima, las ligas de cada país y en qué puesto está la marca frente a las demás. */
const marcasDe = (c: Ctx, k: Competencia): number => c.fms.marcas(k.enlace!).slice(0, c.fms.huecos).filter(Boolean).length

function fila(c: Ctx, l: LigaPais, mias: Competencia[]) {
  const k = mias.find((x) => x.enlace === l.clave)
  if (!k) return { ...l, k: null, conocen: 0, hype: '', publico: '', marcas: '', saldo: '', rojo: false, sinMarcas: false }
  const { saldo } = cuentasDe(c, k), hay = marcasDe(c, k), noche = publicoNoche(k)
  return { ...l, k, conocen: marcaEn(c, k.pais ?? ''), hype: String(Math.round(c.fms.hype(l.clave) ?? 0) || '—'), publico: noche ? noche.toLocaleString('es-ES') : '—', marcas: `${hay}/${c.fms.huecos}`, sinMarcas: !hay, saldo: dineroK(saldo), rojo: saldo < 0 }
}
/** La primera, las que van justo delante y quien persigue a la FMS: siempre se ve a quién hay que adelantar. */
function cercanas(c: Ctx, n: number) {
  const tabla = tablaMarcas(c), yo = tabla.findIndex((x) => x.yo)
  if (yo < n) return tabla.slice(0, n)
  const fin = Math.min(tabla.length, yo + 2)
  return [tabla[0]!, ...tabla.slice(fin - n + 1, fin)]
}
const v = useMundo((c) => {
  const mias = misFms(c), tabla = tablaMarcas(c), yo = tabla.find((x) => x.yo)!, delante = tabla[yo.puesto - 2]
  const b = balanceAnio(c, c.anio), puestas = mias.reduce((a, k) => a + marcasDe(c, k), 0), caben = mias.filter((k) => c.fms.marcas(k.enlace!).length).length * c.fms.huecos
  const gente = mias.reduce((a, k) => a + (k.ed?.a === c.anio ? k.ed.asist : 0), 0)
  const cifras: [string, string, boolean][] = [
    ['Puesto entre las marcas', `${yo.puesto}.º de ${tabla.length}`, false], ['Prestigio', String(Math.round(yo.prest)), false], ['En caja', c.empresa.infinite ? '∞' : dineroK(c.empresa.money), c.empresa.money < 0],
    [`Saldo de ${c.anio}`, dineroK(b.saldo), b.saldo < 0], ['Público este año', gente.toLocaleString('es-ES'), false], ['Patrocinadores', `${puestas} de ${caben}`, false],
  ]
  return {
    cifras, elite: estadosElite(c, temporada()), filas: LIGAS_PAIS.map((l) => fila(c, l, mias)), marcas: cercanas(c, 7), cupo: `${mias.filter((k) => k.pais).length} de ${c.cupoLigas} que permiten tus estrellas`,
    reto: delante ? `A ${Math.max(1, Math.ceil(delante.prest - yo.prest))} de prestigio de ${delante.nombre}` : 'La mejor de todas',
  }
})
</script>

<template>
  <div class="mu-cifras banda"><div v-for="[t, n, mal] in v.cifras" :key="t"><small>{{ t }}</small><b :class="{ 'mu-mal': mal }">{{ n }}</b></div></div>
  <div class="elite-fila corta"><TarjetaElite v-for="e in v.elite" :key="e.puerta.clave" :e="e" corta /></div>
  <div class="mu-cols c-general">
    <Panel titulo="Tus ligas por país" :nota="v.cupo">
      <table class="mu-tabla mu-ligas">
        <thead><tr><th class="iz">País</th><th>Cat.</th><th>Prestigio</th><th>Popularidad</th><th>Hype</th><th title="Media por noche">Público</th><th title="Lo conocida que es la FMS en el país">Te conocen</th><th title="Huecos de patrocinio ocupados">Marcas</th><th title="Lo que deja la liga este año">Saldo</th></tr></thead>
        <tbody>
          <tr v-for="x in v.filas" :key="x.clave" :class="['va', { 'sin-liga': !x.k }]" tabindex="0" @click="verPais(x.clave)" @keydown.enter="verPais(x.clave)">
            <td class="iz"><span class="mu-liga"><LogoLiga :clave="x.clave" :tam="24" /><b>{{ x.pais }}</b></span></td>
            <template v-if="x.k"><td><Categoria :t="x.k.tier" /></td><td>{{ Math.round(x.k.prest) }}</td><td>{{ Math.round(x.k.pop) }}</td><td>{{ x.hype }}</td><td>{{ x.publico }}</td><td>{{ x.conocen }}</td><td :class="{ 'mu-oro': x.sinMarcas }">{{ x.marcas }}</td><td :class="{ 'mu-mal': x.rojo }">{{ x.saldo }}</td></template>
            <td v-else colspan="8">Sin activar</td>
          </tr>
        </tbody>
      </table>
    </Panel>
    <Panel titulo="Las marcas del freestyle" :nota="v.reto">
      <template v-for="x in v.marcas" :key="x.id">
        <div v-if="x.yo" class="mu-fila una elegida"><b class="mu-pos">{{ x.puesto }}</b><LogoLiga clave="fms_internacional" :tam="26" /><div class="mu-t"><b>FMS</b></div><Medidor :v="x.prest" tono="oro" style="flex:0 0 130px" /></div>
        <button v-else type="button" class="mu-fila una" @click="verOrganizacion(x.id)"><b class="mu-pos">{{ x.puesto }}</b><Escudo :siglas="x.siglas" :color="x.color" :tam="26" /><div class="mu-t"><b>{{ x.nombre }}</b></div><Medidor :v="x.prest" style="flex:0 0 130px" /></button>
      </template>
    </Panel>
  </div>
</template>
