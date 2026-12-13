import { INTL, ldef } from '../../../juego/datos/constantes.js'
import { pick } from '../../../juego/datos/generador-freestylers.js'
import { CITY_EVENTS, cityFill } from '../../../juego/eventos/ciudades.js'
import { uqIntlGov } from '../../../juego/eventos/whatsapp.js'
import { fname } from '../../../juego/nucleo/estado.js'
import { flagOf } from '../../../juego/redes/textos.js'
import { TRF_TXT, trfTxtObj } from '../../../juego/simulacion/traspasos.js'
import type { EventoUnico } from '../../../tipos'
import { efecto, negrita, nota, parrafo, sube } from '../../comunes/texto-rico'
import { duelo, type Noticia, type Redactor } from '../noticia'

type Datos = Record<string, string>

const rellenar = (frase: string, datos: Datos): string => frase.replace(/\{(\w+)\}/g, (hueco, clave: string) => datos[clave] ?? hueco)

const skoneEnMexico = (nombre: string): Noticia['bloques'] => [
  parrafo(`La temporada de ${nombre} en FMS México ha sido un exitazo: sold out, visitas por las nubes y la afición mexicana rendida. Los organizadores y el público quieren que se quede `, negrita('otro año más'), '.'),
]

/** Cómo le fue a alguien en una liga que no es la de su país. */
function traspaso(ev: EventoUnico): Noticia {
  const { key, fid, rel } = ev
  const exito = ev.res! > 0
  const datos = trfTxtObj(ev) as Datos
  const base = { seccion: `${exito ? '🌟' : '📉'} ${ldef(key)!.short} · ${exito ? 'Éxito' : 'Fracaso'}`, conCara: true }
  if (key === 'fms_mexico' && fname(fid) === 'Skone') {
    return {
      ...base, titulo: 'Skone fue un éxito en México',
      bloques: [...skoneEnMexico('Skone'), efecto(true, 'Si lo vuelves a fichar para FMS México el año que viene mantendrá hype 99, +10% de taquilla, +10% de visitas y +5% de PTB.')],
    }
  }
  if (exito) {
    return {
      ...base, titulo: rellenar('{n} triunfa en {liga}', datos),
      bloques: [
        parrafo(rellenar(pick(TRF_TXT.good), datos)),
        efecto(true, 'Durante toda la temporada sus batallas han tenido +10% de visitas y +5% de PTB.'),
        rel ? parrafo('Lástima: ha descendido, así que no podrá aprovecharlo el año que viene.') : parrafo(`Si lo mantienes en ${datos.liga} la próxima temporada `, negrita('conservará esta pasiva'), '.'),
      ],
    }
  }
  return {
    ...base, titulo: rellenar('{n} no conecta con {liga}', datos),
    bloques: [
      parrafo(rellenar(pick(TRF_TXT.bad), datos)),
      efecto(false, 'Durante toda la temporada sus batallas han tenido −30% de visitas y −8% de PTB.'),
      rel ? parrafo('Al menos ha descendido: no tendrás que cargar con él el año que viene.') : parrafo(`Si lo vuelves a fichar para ${datos.liga} la próxima temporada `, negrita('arrastrará este nerfeo'), ' y la gente se quejará.'),
    ],
  }
}

function sedeRechazada({ id, from, opts = [] }: EventoUnico): Noticia {
  return {
    seccion: `🏛️ ${INTL.name}`, titulo: `El gobierno de ${from} no quiere la Internacional`,
    bloques: [
      parrafo(`A pocos meses del ${INTL.name}, el gobierno de `, negrita(from!), ' ha comunicado que no quiere el evento en su país. Hay que buscar otra sede en América.'),
      nota(`No puede ser España ni ${opts.length ? 'la sede de la temporada anterior' : 'la misma sede'}.`),
    ],
    botones: opts.length
      ? opts.map((pais) => ({ texto: pais, bandera: flagOf(pais), accion: () => uqIntlGov(id, pais) }))
      : [{ texto: 'Seguir', tipo: 'primary', accion: () => uqIntlGov(id, null) }],
  }
}

interface EventoDeCiudad { kick?: string; title?: string; text?: string }

function ciudad(ev: EventoUnico): Noticia {
  const { kick, title, text }: EventoDeCiudad = CITY_EVENTS[ev.idx!] ?? {}
  return {
    seccion: kick || `📍 ${ev.city}`, titulo: cityFill(title || '{n} en {ciudad}', ev), conCara: true,
    bloques: [parrafo(cityFill(text ?? '', ev)), ...(ev.fx?.length ? [efecto(!!ev.good, ev.fx.join(' · '))] : [])],
  }
}

/** Sedes, traspasos y otras noticias de la temporada. */
export const TEMPORADA: Record<string, Redactor> = {
  trf: traspaso,
  intlgov: sedeRechazada,
  city: ciudad,
  // ya no sale, pero puede quedar pendiente en partidas antiguas: ahora es un traspaso
  skone: ({ fid }) => ({
    seccion: '🇲🇽 FMS México', titulo: 'Skone fue un éxito en México', conCara: true,
    bloques: [...skoneEnMexico(fname(fid)), efecto(true, 'Si lo vuelves a fichar para FMS México mantendrá hype 99, +10% de taquilla y +10% de visitas.')],
  }),
  azecat: ({ j, ex }) => ({
    seccion: '🎟️ FMS México · Ecatepec', titulo: 'Azuky agota las entradas en Ecatepec', conCara: true,
    bloques: [
      parrafo('Azuky ha hecho ', negrita('sold out'), ' de entradas en Ecatepec gracias a sus fans, pero la jornada va a ser un caos: Azuky parará la batalla cada rato.'),
      efecto(true, `+10 de nivel temporal para Azuky en la J${j! + 1}${ex ? ' (en su exhibición)' : ''}.`),
    ],
  }),
  monjes: ({ a, b }) => ({
    seccion: '🛐 Under valenciano', titulo: '¡Batalla de los Monjes!',
    bloques: [
      duelo(a!, b!),
      parrafo('Ortiz contra Spolker. El Under valenciano ha enloquecido con la batalla.'),
      parrafo(sube('+5 de fama'), ' y ', sube('+3 de nivel'), ' para los dos.'),
    ],
  }),
}
