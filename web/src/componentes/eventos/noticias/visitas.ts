import { RB_INT } from '../../../juego/competiciones/red-bull.js'
import { INTL, ldef } from '../../../juego/datos/constantes.js'
import { EXTRA_IMG } from '../../../juego/datos/imagenes.js'
import { TECH_EV } from '../../../juego/eventos/whatsapp.js'
import { cur, fname } from '../../../juego/nucleo/estado.js'
import { money } from '../../../juego/nucleo/fechas.js'
import { fmtViews, fpt, ptbOf, RIVAL_VARS, rivalFill } from '../../../juego/simulacion/batallas-fms.js'
import type { Batalla, EventoUnico, Temporada } from '../../../tipos'
import { baja, centrado, negrita, parrafo, sube, type Parrafo, type Pieza } from '../../comunes/texto-rico'
import { duelo, type Redactor } from '../noticia'

const imagen = (clave: string): string => (EXTRA_IMG as Record<string, string>)[clave] ?? ''

const despuesDe = ({ after }: EventoUnico): number => Number(after ?? 0)

const ganancia = (inc: number | undefined): Pieza[] => (inc ? [' · ', sube(`+${money(inc)}`)] : [])

/** «▶ 1 M → 2 M · +3.000 €» */
const visitasNuevas = (ev: EventoUnico): Parrafo =>
  parrafo(`▶ ${fmtViews(ev.before ?? 0)} → `, sube(fmtViews(despuesDe(ev))), ...ganancia(ev.inc))

const BATALLAS_VIRALES: Record<string, [seccion: string, titulo: string, texto: string]> = {
  azuky: ['🌐 Internet', 'Azuky y Nota Roja rompen internet', 'La batalla está en todas partes.'],
  rq: ['⚔️ Redes', 'Patrocinados de Quesada contra el Elegido de Gazir', 'El pique entre los dos bandos dispara la batalla.'],
  women: ['👑 Redes', 'Batalla femenina', 'La comunidad se vuelca con la batalla.'],
  metric: ['🔥 Viral', 'Un 4x4 a métricas para la historia', 'Los dos métricos dejaron un 4x4 a métricas que está dando la vuelta a las redes: clips en TikTok, reacciones y todo el mundo hablando de la batalla.'],
}

/** Batallas y jornadas que ganan o pierden visitas. */
export const VISITAS: Record<string, Redactor> = {
  zasko: ({ good, extra, inc }) => ({
    seccion: good ? '🔥 Redes' : '😶 Redes', titulo: good ? 'Zasko tuvo un buen día' : 'Zasko tuvo un mal día', conCara: true,
    bloques: [good
      ? parrafo('Zasko se salió ayer. Su batalla está volando en YouTube: ', sube('+15% de visitas'), ...(extra ? [' (', sube(`+${fmtViews(extra)} visitas`), ...ganancia(inc), ')'] : []), '.')
      : parrafo('A Zasko no le salió nada ayer. ', baja('−15% de hype'), '.')],
  }),
  pairv: (ev) => {
    const [seccion, titulo, texto] = BATALLAS_VIRALES[ev.sub!]!
    return { seccion, titulo, bloques: [duelo(ev.a!, ev.b!, 28), parrafo(texto), visitasNuevas(ev)] }
  },
  ego: ({ fid, rival, loss }) => ({
    seccion: '🤬 YouTube', titulo: 'Mr. Ego soltó una burrada en directo', conCara: true,
    bloques: [
      parrafo(`La IA de YouTube ha desmonetizado el vídeo de su batalla contra ${fname(rival)}: pierdes lo que habías ganado con sus visitas.`),
      parrafo(baja(`−${money(loss ?? 0)}`), ` · pero el hype por ${fname(fid)} sube: `, sube('+3 de hype'), '.'),
    ],
  }),
  factoria: ({ key, j }) => ({
    seccion: '📺 La Factoría', titulo: 'La Factoría ha hecho la previa de tu jornada',
    bloques: [
      ...(imagen('factoria') ? [{ logo: imagen('factoria'), alt: 'La Factoría', redondo: true }] : []),
      parrafo(`La Factoría ha dedicado su programa a la previa de la J${j! + 1} de ${ldef(key)!.name}. La gente llega con muchas ganas.`),
      parrafo(sube('+10% de hype'), ' y ', sube('+1 de fama'), ' para tus competidores de esta liga.'),
    ],
  }),
  tech: ({ v, key, j, lost, loss }) => {
    const [emoji, frase, titulo] = TECH_EV[v!] as [string, string, string]
    return {
      seccion: '📡 Directo', titulo,
      bloques: [
        parrafo(`${emoji} ${frase} durante la J${j! + 1} de ${ldef(key)!.name} y mucha gente se fue del directo.`),
        parrafo('La jornada tuvo ', baja('−20% de visitas'), ` (${fmtViews(lost ?? 0)} menos · `, baja(`−${money(loss ?? 0)}`), ').'),
      ],
    }
  },
  ryker: (ev) => ({
    seccion: '🎬 YouTube', titulo: `Ryker hace un edit del minuto de ${fname(ev.fid)}`,
    bloques: [
      { logo: imagen('ryker'), alt: 'Ryker' },
      parrafo(`El canal de Ryker ha subido un edit del minutazo de ${fname(ev.fid)} y ya va por `, negrita(fmtViews(ev.edit || 1_000_000)), ' de visitas. La batalla original no para de subir.'),
      visitasNuevas(ev),
    ],
  }),
  reggae: (ev) => ({
    seccion: '🎶 Redes', titulo: `${fname(ev.fid)} hizo un minutazo a puro reggae`, conCara: true,
    bloques: [parrafo(`El minuto de ${fname(ev.fid)} se ha hecho viral y su batalla no para de sumar.`), visitasNuevas(ev)],
  }),
  rival: (ev) => {
    const [seccion, titulo, texto] = RIVAL_VARS[ev.v ?? 0] as [string, string, string]
    return {
      seccion, titulo: rivalFill(titulo, ev),
      bloques: [
        duelo(ev.a!, ev.b!),
        parrafo(rivalFill(texto, ev)),
        { visitas: [ev.before ?? 0, despuesDe(ev)] },
        centrado(sube('+15% de visitas'), ...ganancia(ev.inc)),
      ],
    }
  },
  viral: (ev) => ({
    seccion: '🌐 Internet', titulo: 'Chuty y Aczino rompen internet',
    bloques: [parrafo(`La batalla de ayer en el ${ev.comp === 'fms' ? INTL.name : RB_INT.name} está en todas partes.`), visitasNuevas(ev)],
  }),
  recup: ({ key, j, mi }) => {
    const m = (cur() as unknown as Temporada).leagues[key]!.rounds[j!]![mi!] as Batalla
    const [a, b] = ptbOf(m) as [number, number]
    return {
      seccion: '🎤 Recuperativa', titulo: `Batalla recuperativa · J${j! + 1} de ${ldef(key)!.short}`,
      bloques: [
        duelo(m.a, m.b!, 28, 18),
        centrado('Gana ', negrita(fname(m.result!.winner)), ` ${m.lb ?? ''} · PTB ${fpt(a)}–${fpt(b)} · ▶ ${fmtViews(m.views)}`),
      ],
    }
  },
}
