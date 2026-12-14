<script setup lang="ts">
import { reactive } from 'vue'
import { rescindir, costoRescindir } from '../../mundo/contratos'
import { PAISES_MUNDO } from '../../mundo/datos/ciudades'
import { FUENTES, type Fuente } from '../../mundo/datos/textos'
import { DATOS_FUENTE, enviarOjeo } from '../../mundo/desarrollo'
import { dinero, edad, fechaAbs } from '../../mundo/nucleo'
import { CONTRATOS, PROGRAMAS } from '../../mundo/parametros'
import type { Contrato, Informe } from '../../mundo/tipos'
import { paginar } from '../../pantallas/pc.js'
import { filas, hacer, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Retrato from '../comunes/Retrato.vue'
import { showFreestyler } from '../freestylers/ficha'
import Panel from '../mundo/Panel.vue'
import Persona from '../mundo/Persona.vue'
import { cambiarPermiso, estadoPermiso } from '../../mundo/permisos'
import { cambiosDe } from '../../mundo/progreso'
import { confirmar, negociar, verProgramas } from './ventanas'

const ojeo = reactive<{ pais: string; fuente: Fuente }>({ pais: 'España', fuente: 'plaza' })
const FUENTES_LISTA = Object.keys(FUENTES) as Fuente[]

const v = useMundo((c) => {
  const { cia } = c.m
  const mios = paginar('emp_tal', [...cia.contratos].sort((a, b) => (c.persona(b.f)?.nivel ?? 0) - (c.persona(a.f)?.nivel ?? 0)), filas(106, 150, 3), String(cia.contratos.length))
  const libres = cia.informes.filter((i) => !c.m.carreras[i.f]?.retiro && c.persona(i.f) && !cia.contratos.some((x) => x.f === i.f)).sort((a, b) => b.pot[1] + b.fiab / 8 - a.pot[1] - a.fiab / 8)
  const informes = paginar('emp_inf', libres, filas(52, 285), String(libres.length))
  return {
    mios, informes,
    contratos: (mios.items as Contrato[]).map((x) => {
      const quien = c.persona(x.f), k = c.m.carreras[x.f], cambio = quien && k ? (cambiosDe(quien, k)?.nivel ?? 0) : 0, prog = cia.programas.filter((p) => p.f === x.f)
      return { x, sale: estadoPermiso(c, x.f).libre, parado: !k?.t.b && !c.enMisLigas(x.f), cambio: cambio > 0 ? `+${cambio}` : cambio < 0 ? `−${-cambio}` : '', salida: x.salida?.txt ?? '', tipo: CONTRATOS[x.tipo].nombre, nivel: c.persona(x.f)?.nivel ?? 0, quien: c.persona(x.f), nombre: c.persona(x.f)?.name ?? '', sube: k ? Math.round(k.t.v) : 0, b: k?.t.b ?? 0, hasta: fechaAbs(x.hasta), saldo: x.ganado - x.invertido, prog: prog.map((p) => PROGRAMAS[p.tipo].nombre).join(' y '), coste: dinero(costoRescindir(c, x)), sat: x.sat < 35 ? 'Quiere irse' : x.sat < 55 ? 'Con dudas' : 'A gusto', mal: x.sat < 35 }
    }),
    lista: (informes.items as Informe[]).map((i) => ({ i, anios: edad(c.m.carreras[i.f]!, c.anio) })),
    ojeos: cia.ojeos.map((o) => `${o.pais}, ${FUENTES[o.fuente as Fuente]}: informes el ${fechaAbs(o.fin)}`),
  }
})
const romper = (x: Contrato, nombre: string, coste: string): void => confirmar({ titulo: `¿Romper con ${nombre}?`, antes: `Pagas ${coste}, pierdes fama de cumplir y no querrá volver a hablar contigo en meses.`, boton: 'Romper contrato' }, (c) => rescindir(c, x.id))
</script>

<template>
  <div class="mu-cols c2">
    <Panel titulo="Gente que representas" :nota="v.mios.total ? `${v.mios.total} con contrato` : ''">
      <template #lado><Paginador :pag="v.mios" /></template>
      <ul v-if="v.contratos.length" class="rep-gente">
        <li v-for="f in v.contratos" :key="f.x.id">
          <button type="button" class="rep-quien" @click="showFreestyler(f.x.f)"><Retrato v-if="f.quien" class="rep-foto" :de="f.quien" etiqueta="span" /><span><strong>{{ f.nombre }}</strong><small>{{ f.tipo }}<br>Hasta el {{ f.hasta }}</small></span></button>
          <dl>
            <div><dt>Nivel</dt><dd>{{ f.nivel }} <small v-if="f.cambio" :class="f.cambio.startsWith('+') ? 'mu-bien' : 'mu-mal'" title="Desde el último cierre de año">{{ f.cambio }}</small></dd></div>
            <div title="Batallas ganadas y disputadas este año"><dt>Batallas</dt><dd>{{ f.sube }}/{{ f.b }}</dd></div>
            <div><dt>Al mes</dt><dd>{{ dinero(f.x.mensual) }}</dd></div>
            <div title="Lo que ha generado menos lo que has puesto"><dt>Saldo</dt><dd :class="f.saldo < 0 ? 'mu-mal' : 'mu-bien'">{{ dinero(f.saldo) }}</dd></div>
          </dl>
          <p :class="{ 'mu-mal': f.mal }"><b>{{ f.sat }}</b><template v-if="f.parado && !f.sale">. Sin batallas: si no compite, se oxida</template><template v-else-if="f.salida">. {{ f.salida }}</template><template v-if="f.prog">. En formación: {{ f.prog }}</template></p>
          <div class="rep-botones"><button :class="['btn small', { 'mu-activo': f.prog }]" @click="verProgramas(f.x.f)">Formar</button><button :class="['btn small', { 'mu-activo': f.sale }]" :title="f.sale ? 'Va solo a unders y cosas pequeñas. Las competencias grandes te lo piden.' : 'Ahora no compite fuera'" @click="hacer((c) => cambiarPermiso(c, f.x.f))">{{ f.sale ? 'Compite' : 'En pausa' }}</button><button class="btn small danger" title="Romper contrato" @click="romper(f.x, f.nombre, f.coste)">Romper</button></div>
        </li>
      </ul>
      <p v-else class="mu-vacio">Todavía no representas a nadie. Negocia con alguien de los informes o desde la ficha de cualquier freestyler.</p>
    </Panel>

    <div class="mu-pila">
      <Panel titulo="Buscar talento">
        <div class="mu-fila"><div class="mu-t mu-botones">
          <select v-model="ojeo.pais" aria-label="País"><option v-for="p in PAISES_MUNDO" :key="p">{{ p }}</option></select>
          <select v-model="ojeo.fuente" aria-label="Dónde buscar"><option v-for="f in FUENTES_LISTA" :key="f" :value="f">En {{ FUENTES[f] }}</option></select>
          <button class="btn small primary" @click="hacer((c) => enviarOjeo(c, ojeo.pais, ojeo.fuente))">Enviar por {{ dinero(DATOS_FUENTE[ojeo.fuente].costo) }}</button>
          <small style="flex-basis:100%;color:var(--gray)">{{ DATOS_FUENTE[ojeo.fuente].txt }}<template v-for="o in v.ojeos" :key="o"><br>En marcha: {{ o }}.</template></small>
        </div></div>
      </Panel>
      <Panel titulo="Informes" nota="Nivel y techo son estimaciones">
        <template #lado><Paginador :pag="v.informes" /></template>
        <div v-for="{ i, anios } in v.lista" :key="i.f" class="mu-fila una" :title="i.nota">
          <div class="mu-t"><Persona :id="i.f" :dato="`${anios} años. ${i.nota}`" /></div>
          <span class="mu-num">{{ i.nivel[0] }}–{{ i.nivel[1] }}<small>nivel</small></span><span class="mu-num mu-oro">{{ i.pot[0] }}–{{ i.pot[1] }}<small>techo, {{ i.fiab }} %</small></span>
          <button class="btn small" @click="negociar(i.f)">Negociar</button>
        </div>
        <p v-if="!v.lista.length" class="mu-vacio">Sin informes. Envía a alguien a buscar.</p>
      </Panel>
    </div>
  </div>
</template>
