import { maxLeagues } from '../../juego/datos/constantes.js'
import { empresa, estado } from '../../vue/juego'
import { negrita, parrafo, type Parrafo, type Pieza } from '../comunes/texto-rico'

export interface DatosTutorial {
  icono: string
  titulo: string
  parrafos: Parrafo[]
  /** Consejos, en una ventana más ancha. */
  lista?: Pieza[][]
  ancho?: boolean
  boton?: string
}

const aviso = (texto: string): Parrafo => ({ piezas: [texto], clase: 'tut-warn' })

/** Lo que se explica al desbloquear algo. */
export const TUTORIALES: Record<string, () => DatosTutorial> = {
  lineup: () => ({
    icono: '📝', titulo: '¡Bienvenido! Vas a crear tu primer line up', ancho: true, boton: '¡Vamos!',
    parrafos: [
      parrafo('Aquí decides en qué se va el dinero de tu empresa: el ', negrita('caché anual'), ' de los ', negrita('10 competidores'), ' de la liga. Lo pagas al ficharlos y te dura toda la temporada.'),
    ],
    lista: [
      [negrita('🎨 Varía estilos.'), ' Cada estilo brilla en rondas distintas (punchline, flow, ingenio…). Un cartel variado da batallas más igualadas y más vistosas.'],
      [negrita('💰 Deja margen.'), ' No te gastes todo: durante la temporada habrá imprevistos (bajas, sustitutos, exhibiciones, recuperativas…) y los tendrás que pagar.'],
      [negrita('🎙️ Host y 🎧 DJ.'), ' Cada liga necesita un host (speaker) y un DJ. Te dan ', negrita('pasivas'), ' durante todo tu año competitivo.'],
      [negrita('🏠 Prioriza a los locales.'), ' Los hosts y DJs del país de la liga aplican su pasiva ', negrita('completa'), '; los de fuera, reducida.'],
      [negrita('🤝 Patrocinadores.'), ' Colócalos antes de empezar la temporada: pagan en cada jornada y algunos dan efectos extra que te ayudarán durante el año.'],
    ],
  }),
  sbx: () => ({
    icono: '🔓', titulo: '¡Temporada de 5 estrellas completada!',
    parrafos: [
      estado().ui.sbxNew
        ? parrafo('Has llevado tu empresa a lo más alto. Como premio, ', negrita('el modo Sandbox queda desbloqueado'), ': ya puedes elegirlo al empezar una partida nueva, con todo abierto y dinero infinito.')
        : parrafo('Has llevado tu empresa a lo más alto. El modo Sandbox ya lo tenías desbloqueado.'),
      parrafo('Esta partida sigue igual: los competidores pueden seguir rechazando la FMS y tienes que seguir cuidando la caja.'),
    ],
  }),
  s2: () => ({
    icono: '⭐', titulo: '¡Has ganado tu primera estrella!',
    parrafos: [
      parrafo('Empieza la temporada 2. Con cada estrella tu empresa crece: ahora puedes tener ', negrita(`${maxLeagues(empresa().stars)} FMS activas`), ' a la vez y cada liga admite ', negrita('3 patrocinadores'), '.'),
      parrafo('Abre la nueva liga desde ', negrita('Ligas'), ', ficha a su plantilla y colócala en el calendario.'),
      aviso('⚠️ Ojo: si repites las mismas batallas temporada tras temporada, la gente se cansa y esas batallas tendrán cada vez menos visitas. Renueva los carteles.'),
    ],
  }),
  intl: () => ({
    icono: '🌎', titulo: '¡Has desbloqueado la FMS Internacional!',
    parrafos: [
      parrafo(`Con ${empresa().stars} estrellas puedes tener `, negrita('4 FMS activas'), ', y con 4 ligas se abre la ', negrita('FMS Internacional'), ': los mejores de cada liga se clasifican y se juega en eliminatorias en la sede que elijas.'),
      parrafo('Actívala en el menú de la temporada, elige sede y ponle fecha después de la última jornada nacional. Es el evento que más taquilla y visitas deja.'),
    ],
  }),
}
