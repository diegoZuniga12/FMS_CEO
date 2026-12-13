<script setup lang="ts">
import { nrm, photoOf } from '../../juego/datos/constantes.js'
import { customJD, dbList } from '../../juego/nucleo/base-de-datos.js'
import { dineroCorto } from '../../vue/dinero'
import { flagOf } from '../../juego/redes/textos.js'
import { jdImg, jdLikesTxt, JUDGES } from '../../juego/staff/jurados.js'
import { dbJdOpen, dbOpen } from '../../pantallas/base-de-datos.js'
import { render } from '../../pantallas/nucleo/interfaz.js'
import { paginar, pcFit } from '../../pantallas/pc.js'
import { estado, useJuego } from '../../vue/juego'
import type { Competidor, Staff } from '../../tipos'
import Avatar from '../comunes/Avatar.vue'
import Paginador from '../comunes/Paginador.vue'
import { Texto } from '../comunes/Texto'
import CabeceraMenu from '../menu/CabeceraMenu.vue'
import PestanasBase from './PestanasBase.vue'

const porSalario = (a: Staff, b: Staff): number =>
  Number(!!b.custom) - Number(!!a.custom) || b.cost - a.cost || a.name.localeCompare(b.name, 'es')

const v = useJuego(() => {
  const texto: string = estado().ui.dbQ || ''
  const q = texto.toLowerCase()
  const propios = customJD() as Staff[]
  const competidores = new Map((dbList() as Competidor[]).map((f) => [nrm(f.name) as string, f]))
  const lista = (JUDGES as Staff[])
    .filter((j) => !q || j.name.toLowerCase().includes(q) || (j.likes ?? []).join(' ').toLowerCase().includes(q))
    .sort(porSalario)
  const { items, ...pag } = paginar('dbj', lista, pcFit(250, 78, window.innerHeight > 800 ? 285 : 262), q)
  const jurados = (items as Staff[]).map((j) => {
    const f = competidores.get(nrm(j.name))
    return {
      ...j,
      ficha: f?.key,
      compite: j.custom ? !!propios.find((c) => c.jid === j.jid)?.fs : !!f,
      pais: j.country || f?.country || 'España',
      foto: (j.photo || (f ? photoOf(f) : jdImg(j))) as string | null,
      gustos: jdLikesTxt(j) as string,
    }
  })
  return { texto, pag, jurados, total: JUDGES.length, propios: propios.length }
})

type Jurado = typeof v.value.jurados[number]

function buscar(e: Event): void {
  estado().ui.dbQ = (e.target as HTMLInputElement).value
  render()
}

// los del juego no se editan; los que además compiten se editan en su ficha de competidor
function abrir(j: Jurado): void {
  if (!j.custom) return
  if (j.compite) dbOpen(j.ficha)
  else dbJdOpen(j.jid)
}
</script>

<template>
  <CabeceraMenu titulo="Jurados"><span class="top-spacer"></span><button class="btn primary" @click="dbJdOpen('new')"><Texto t="➕ Crear jurado" /></button></CabeceraMenu>
  <PestanasBase activa="jd" />
  <p class="step-note">Crea jurados nuevos o haz jurado a un competidor (desde su ficha en "Competidores"). Elige los dos estilos que más le gustan y su salario. Aparecerán al elegir el jurado de tus ligas. {{ v.total }} jurados · {{ v.propios }} creados por ti.</p>
  <div class="db-tools"><input id="dbQ" class="ex-q" placeholder="Buscar jurado o estilo" :value="v.texto" @input="buscar"><Paginador :pag="v.pag" /></div>
  <div class="pick-grid db-grid">
    <div v-for="j in v.jurados" :key="j.name" :class="['pick-item', { ro: !j.custom }]" @click="abrir(j)">
      <Avatar :de="{ name: j.name, country: j.pais, photo: j.foto }" :tam="36" :letra="16" />
      <div style="min-width:0;">
        <div class="pname">{{ j.name }}<template v-if="j.custom">{{ ' ' }}<span class="tag-mini">tuyo</span></template><template v-if="j.compite">{{ ' ' }}<span class="tag-mini"><Texto t="🎤 competidor" /></span></template></div>
        <div class="pcountry"><Texto :t="`❤️ ${j.gustos}`" /></div>
        <div class="pcountry"><Texto :t="flagOf(j.pais)" imagenes /> {{ j.pais }}<Texto v-if="j.txt" t=" · ⚡" /></div>
      </div>
      <div class="pick-stats"><span class="sal">{{ dineroCorto(j.cost) }}</span></div>
    </div>
    <div v-if="!v.jurados.length" class="step-note">Nadie coincide.</div>
  </div>
</template>
