<script setup lang="ts">
import { ldef } from '../../juego/datos/constantes.js'
import { salaryOf, STYLES, styleOf } from '../../juego/datos/estilos.js'
import { money } from '../../juego/nucleo/fechas.js'
import { signedLeagueOf } from '../../juego/simulacion/pretemporada.js'
import { NOMBRE_ATRIBUTO } from '../../mundo/datos/textos'
import { closeModal } from '../../pantallas/nucleo/interfaz.js'
import { estado, freestyler, temporada, useJuego } from '../../vue/juego'
import { contexto } from '../../mundo/conexion'
import { cambiarPermiso } from '../../mundo/permisos'
import { hacer } from '../../vue/mundo'
import { openEditFS } from '../ajustes/ventanas'
import EtiquetaEstilo from '../comunes/EtiquetaEstilo.vue'
import Retrato from '../comunes/Retrato.vue'
import { Texto } from '../comunes/Texto'
import { negociar, verProgramas } from '../empresa/ventanas'
import { carreraDe } from '../mundo/carrera'
import Linea from '../mundo/Linea.vue'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'
import EditarParametros from './EditarParametros.vue'
import PalmaresFreestyler from './PalmaresFreestyler.vue'

/** Todo lo que se sabe de un freestyler en una sola pantalla: números, estilo, títulos y carrera. */
const props = defineProps<{ id: string }>()

const v = useJuego(() => {
  const quien = freestyler(props.id)
  const liga = signedLeagueOf(temporada(), props.id) as string | null
  const { name, country, custom, nivel, fama, hype } = quien
  return {
    quien, name, custom,
    donde: `${country} · ${liga ? ldef(liga)!.name : 'Libre'}`,
    barras: [
      { nombre: 'Nivel', ancho: nivel, color: 'var(--red-bright)', valor: nivel },
      { nombre: 'Fama', ancho: fama, color: 'var(--gold)', valor: fama },
      { nombre: 'Hype', ancho: hype || 0, color: '#b26bff', valor: hype != null ? Math.round(hype) : '—' },
    ],
    estilo: (STYLES as Record<string, { txt: string }>)[styleOf(quien)]!.txt,
    pide: money(salaryOf(quien)) as string,
    conParametros: !!estado().ui.devStats,
  }
})
const k = useJuego(() => (estado().mundo ? carreraDe(contexto(), props.id) : null))
</script>

<template>
  <div class="profile-top fs-cab">
    <Retrato class="profile-avatar" :de="v.quien" />
    <div class="fs-quien">
      <h3>{{ v.name }}<template v-if="v.custom">{{ ' ' }}<span class="tag-mini">creado por ti</span></template></h3>
      <div class="pc">{{ v.donde }}</div>
      <p v-if="k">{{ k.quien }} {{ k.situacion }} <b v-if="k.salon" class="mu-oro">En el Salón de la Fama desde {{ k.salon }}.</b></p>
    </div>
    <div class="mu-botones">
      <button v-if="k?.mio" class="btn small primary" @click="verProgramas(id)">Formar</button>
      <button v-else-if="k?.libre" class="btn small primary" @click="negociar(id)">Negociar un contrato</button>
      <button v-if="k?.tuyo" :class="['btn small', { 'mu-activo': k.sale }]" :title="k.sale ? 'Va solo a unders y cosas pequeñas. Pulsa para que pare.' : 'No va a unders ni a cosas pequeñas. Pulsa para dejarle. Red Bull va aparte.'" @click="hacer((c) => cambiarPermiso(c, id))">{{ k.sale ? 'Compite fuera' : 'Dejar competir fuera' }}</button>
      <button class="btn small" @click="openEditFS(id)"><Texto t="✏️ Editar" /></button>
    </div>
  </div>
  <div class="mu-cifras fs-cifras">
    <div><small>Pide por temporada</small><b>{{ v.pide }}</b></div>
    <div v-for="[t, n] in k?.cifras ?? []" :key="t"><small>{{ t }}</small><b>{{ n }}</b></div>
  </div>
  <div :class="['mu-cols', k ? 'c3i' : 'c2i']">
    <div class="mu-pila">
      <Panel titulo="Cómo llega">
      <div class="stat-bars">
        <Medidor v-for="b in v.barras" :key="b.nombre" :nombre="b.nombre" :v="b.ancho" :texto="String(b.valor)" :cambio="b.nombre === 'Nivel' ? (k?.cambio?.nivel ?? undefined) : k?.cambio ? 0 : undefined" :style="`--med:78px;--barra:${b.color}`" />
      </div>
      <div v-if="k" class="fs-animo"><Medidor v-for="[nombre, n] in k.animo" :key="nombre" :nombre="nombre" :v="n" tono="oro" style="--med:78px" /></div>
      </Panel>
      <Panel v-if="k?.cruces.length" titulo="Con quién se cruza">
        <div class="mu-razones"><div v-for="d in k.cruces" :key="d.id"><span>{{ d.txt }}. {{ d.que }}</span><b>{{ d.cuenta }}</b></div></div>
      </Panel>
    </div>
    <div v-if="k" class="mu-pila">
      <Panel titulo="Estilo"><template #lado><EtiquetaEstilo :de="v.quien" /></template><p class="fs-estilo">{{ v.estilo }}</p></Panel>
      <Panel titulo="Atributos" :nota="k.cambio ? `Cambio desde ${k.cambio.desde}` : ''"><Medidor v-for="[a, n, cambio] in k.atributos" :key="a" :nombre="NOMBRE_ATRIBUTO[a]" :v="n" :cambio="k.cambio ? cambio : undefined" />
      <div v-if="k.niveles.length > 1" class="mu-cols c2i fs-lineas"><Linea :valores="k.niveles" nombre="Nivel" :alto="40" /><Linea :valores="k.famas" nombre="Fama" :alto="40" /></div></Panel>
    </div>
    <div class="mu-pila">
      <Panel v-if="!k" titulo="Estilo"><template #lado><EtiquetaEstilo :de="v.quien" /></template><p class="fs-estilo">{{ v.estilo }}</p></Panel>
      <PalmaresFreestyler :id="id" />
      <Panel v-if="k" titulo="Momentos">
        <div v-for="(h, i) in k.momentos" :key="i" class="mu-nota fs-momento"><time>{{ h.a }}</time><span>{{ h.txt }}</span></div>
        <p v-if="!k.momentos.length" class="mu-vacio">Aún por escribir.</p>
      </Panel>
    </div>
  </div>
  <EditarParametros v-if="v.conParametros" :id="id" />
  <div class="modal-actions"><button class="btn" @click="closeModal()">Cerrar</button></div>
</template>
