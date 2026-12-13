<script setup lang="ts">
import { INTL } from '../../juego/datos/constantes.js'
import { dineroCorto } from '../../vue/dinero'
import { flagOf } from '../../juego/redes/textos.js'
import { elegirJurado, elegirJuradoAuto, intlJdNeed } from '../../juego/staff/internacional.js'
import { intlJdCands, jdBy, jdConflict, jdCost, jdCountry, jdFs, jdImg, jdLikesTxt } from '../../juego/staff/jurados.js'
import type { Staff } from '../../tipos'
import { estado, temporada, useJuego } from '../../vue/juego'
import { Texto } from '../comunes/Texto'
import TarjetaIntl, { type FichaIntl } from './TarjetaIntl.vue'
import { abrirStaffInternacional } from './ventanas-staff'

const PLAZAS = 5
// con más de dos del mismo país, los demás países se quejan
const MAX_POR_PAIS = 2

function ficha(j: Staff, elegidos: string[]): FichaIntl {
  const coste = jdCost(j, INTL.key) as number
  return {
    nombre: j.name,
    foto: jdImg(j),
    etiqueta: jdFs(j) ? 'competidor' : undefined,
    pais: jdCountry(j),
    coste: coste ? dineroCorto(coste) : 'Gratis',
    efectos: [`❤️ ${jdLikesTxt(j)}`, ...(j.txt ? [`⚡ ${j.txt}`] : [])],
    ocupado: elegidos.includes(j.name) ? null : (jdConflict(elegidos, j.name) as string | null),
  }
}

const v = useJuego(() => {
  const s = temporada()
  const elegidos = [...((estado().ui.ijd ?? []) as string[])]
  const paises = elegidos.map((n) => jdCountry(jdBy(n)) as string)
  const porPais = [...new Set(paises)].map((pais) => ({ pais, cuantos: paises.filter((p) => p === pais).length }))
  return {
    elegidos, porPais,
    hacenFalta: intlJdNeed(s) as number,
    quejas: porPais.filter((p) => p.cuantos > MAX_POR_PAIS).map((p) => `${p.cuantos} de ${p.pais}`).join(' y '),
    plazas: Array.from({ length: PLAZAS }, (_, i) => {
      const nombre = elegidos[i]
      const j = nombre ? jdBy(nombre) : undefined
      return nombre && j ? { nombre, foto: jdImg(j) as string | null, bandera: flagOf(jdCountry(j)) } : null
    }),
    candidatos: (intlJdCands(s) as Staff[]).sort((a, b) => b.cost - a.cost).map((j) => ficha(j, elegidos)),
  }
})
</script>

<template>
  <h3><Texto :t="`⚖️ Jurado del ${INTL.name}`" /></h3>
  <p class="step-note">Elige <b>{{ v.hacenFalta }}</b> jurados de tus ligas. Ojo: si pones más de 2 del mismo país, el resto de países se va a quejar.</p>
  <div class="ijd-slots">
    <template v-for="(p, i) in v.plazas" :key="p?.nombre ?? i">
      <button v-if="p" class="ijd-slot full" @click="elegirJurado(p.nombre)"><span class="ijd-ph"><img v-if="p.foto" :src="p.foto" alt=""><template v-else>{{ p.nombre[0] }}</template></span><span class="ijd-n">{{ p.nombre }}</span><small><Texto :t="p.bandera" /></small></button>
      <button v-else class="ijd-slot"><span class="ijd-empty">J{{ i + 1 }}</span></button>
    </template>
  </div>
  <div class="ijd-countries"><span v-for="p in v.porPais" :key="p.pais" :class="['ijd-c', { bad: p.cuantos > MAX_POR_PAIS }]"><Texto :t="flagOf(p.pais)" imagenes /> {{ p.pais }} ×{{ p.cuantos }}</span><span v-if="v.quejas" class="ijd-warn"><Texto :t="`⚠️ Habrá quejas por tener ${v.quejas}`" /></span></div>
  <div class="spk-grid ijd-grid"><TarjetaIntl v-for="c in v.candidatos" :key="c.nombre" :de="c" :elegido="v.elegidos.includes(c.nombre)" :marca="String(v.elegidos.indexOf(c.nombre) + 1)" @pulsar="elegirJurado(c.nombre)" /></div>
  <div class="modal-actions"><span class="step-note" style="margin-right:auto">Elegidos <b>{{ v.elegidos.length }}</b>/{{ v.hacenFalta }}</span><button class="btn" @click="elegirJuradoAuto()">Automático</button><button class="btn primary" :disabled="v.elegidos.length !== v.hacenFalta" @click="abrirStaffInternacional()">Listo</button></div>
</template>
