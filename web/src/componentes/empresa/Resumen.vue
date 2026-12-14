<script setup lang="ts">
import { famaCompania, partesPrestigio, responderPropuesta } from '../../mundo/compania'
import { aceptar, descartar } from '../../mundo/consejo'
import { dinero, hoy, nombreDe } from '../../mundo/nucleo'
import { cambiarObjetivo, premioDe, progreso } from '../../mundo/objetivos'
import { DEPTOS } from '../../mundo/parametros'
import { alternarEnPeticion, cesionDe, datosPermiso } from '../../mundo/permisos'
import { paginar } from '../../pantallas/pc.js'
import type { Propuesta, Recomendacion } from '../../mundo/tipos'
import { filas, hacer, useMundo } from '../../vue/mundo'
import Paginador from '../comunes/Paginador.vue'
import Medidor from '../mundo/Medidor.vue'
import Panel from '../mundo/Panel.vue'

const SI: Record<string, string> = { permiso: 'Dejar ir', tanteo: 'Vender', invitacion: 'Que vaya', renovacion: 'Renovar', aumento: 'Subirle', alianza: 'Firmar' }

const v = useMundo((c) => {
  const { cia } = c.m
  const bandeja = paginar('emp_band', cia.bandeja, filas(112, 420, 2), String(cia.bandeja.length))
  const consejo = paginar('emp_cons', cia.recs, filas(92, 190, 3), String(cia.recs.length))
  return {
    bandeja, consejo,
    propuestas: (bandeja.items as Propuesta[]).map((p) => ({ ...p, quedan: p.vence - hoy(c), si: SI[p.tipo] ?? 'Aceptar', paga: p.tipo === 'permiso' ? dinero(cesionDe(c, datosPermiso(p))) : '', gente: p.tipo === 'permiso' ? datosPermiso(p).ids.map((id) => ({ id, nombre: nombreDe(c, id), va: !datosPermiso(p).no.includes(id) })) : [] })),
    consejos: (consejo.items as Recomendacion[]).map((r) => ({ ...r, quien: DEPTOS[r.depto].nombre, cuesta: r.costo ? dinero(r.costo) : 'Sin coste' })),
    metas: cia.objetivos.filter((o) => !o.estado).map((o) => { const hay = progreso(c, o), p = premioDe(c, o); return { id: o.id, txt: o.txt, v: Math.max(0, (hay / Math.max(1, o.meta)) * 100), dato: o.meta > 1 ? `${Math.max(0, hay).toLocaleString('es-ES')} de ${o.meta.toLocaleString('es-ES')}` : 'Pendiente', premio: `+${p.puntos} puntos y ${dinero(p.dinero)}` } }),
    fama: famaCompania(c), partes: partesPrestigio(c).filter((p) => p.v), sinEquipo: !cia.personal.length,
  }
})
</script>

<template>
  <div class="mu-cols c3">
    <div class="mu-pila">
    <Panel titulo="Sobre la mesa" :nota="v.bandeja.total ? 'Responde antes de que caduque' : ''">
      <template #lado><Paginador :pag="v.bandeja" /></template>
      <div v-for="p in v.propuestas" :key="p.id" class="mu-fila" style="align-items:flex-start">
        <div class="mu-t"><b>{{ p.titulo }}</b><small>{{ p.txt }}</small>
          <div v-if="p.gente.length" class="mu-chips permiso"><button v-for="g in p.gente" :key="g.id" type="button" :aria-pressed="g.va" :title="g.va ? 'Va si dices que sí. Pulsa para que se quede.' : 'Se queda. Pulsa para dejarle ir.'" @click="hacer((c) => alternarEnPeticion(c, p.id, g.id))">{{ g.nombre }}</button></div>
          <div class="mu-botones" style="margin-top:6px"><button class="btn small primary" @click="hacer((c) => responderPropuesta(c, p.id, true))">{{ p.si }}<template v-if="p.paga"> por {{ p.paga }}</template></button><button class="btn small" @click="hacer((c) => responderPropuesta(c, p.id, false))">No</button><small style="align-self:center">Quedan {{ p.quedan }} días</small></div>
        </div>
      </div>
      <p v-if="!v.propuestas.length" class="mu-vacio">Nadie espera respuesta tuya. Las organizaciones y tus representados escriben aquí según avanza la temporada.</p>
    </Panel>
      <Panel titulo="De dónde sale tu prestigio">
        <div class="mu-razones"><div v-for="p in v.partes" :key="p.txt"><span>{{ p.txt }}</span><b :class="{ 'mu-mal': p.v < 0 }">{{ p.v.toLocaleString('es-ES') }}</b></div></div>
      </Panel>
    </div>

    <Panel titulo="Tu equipo propone">
      <template #lado><Paginador :pag="v.consejo" /></template>
      <div v-for="r in v.consejos" :key="r.id" class="mu-fila" style="align-items:flex-start">
        <div class="mu-t"><b>{{ r.titulo }}</b><small>{{ r.por }}</small>
          <div class="mu-botones" style="margin-top:5px"><button class="btn small primary" @click="hacer((c) => aceptar(c, r.id))">Hacerlo</button><button class="btn small" @click="hacer((c) => descartar(c, r.id))">Descartar</button><small style="align-self:center">{{ r.quien }} · {{ r.cuesta }} · confianza {{ r.conf }} %</small></div>
        </div>
      </div>
      <p v-if="!v.consejos.length" class="mu-vacio">{{ v.sinEquipo ? 'Sin equipo no hay quien proponga. Contrata a alguien en Equipo.' : 'Nada nuevo este mes. Tu equipo revisa la situación cada mes.' }}</p>
    </Panel>

    <Panel titulo="Objetivos" nota="Opcionales y sin plazo">
        <div v-for="o in v.metas" :key="o.id" class="mu-fila"><div class="mu-t"><b>{{ o.txt }}</b><Medidor :v="o.v" :texto="o.dato" tono="oro" /><small>{{ o.premio }}</small></div><button class="btn small" :aria-label="`Cambiar objetivo: ${o.txt}`" @click="hacer((c) => cambiarObjetivo(c, o.id))">Cambiar</button></div>
      </Panel>
  </div>
</template>
