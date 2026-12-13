import { RB_INT } from '../../../juego/competiciones/red-bull.js'
import { INTL, ldef } from '../../../juego/datos/constantes.js'
import { fname } from '../../../juego/nucleo/estado.js'
import { money } from '../../../juego/nucleo/fechas.js'
import { isPandemic } from '../../../juego/nucleo/partida.js'
import { fmtViews } from '../../../juego/simulacion/batallas-fms.js'
import { isWSF } from '../../../juego/simulacion/ligas.js'
import { baja, efecto, negrita, nota, parrafo, sube } from '../../comunes/texto-rico'
import { duelo, type Redactor } from '../noticia'

const liga = (clave: string): string => ldef(clave)!.name

/** Por qué se baja alguien del «Vida o muerte». */
const MOTIVOS_BAJA: Record<string, string> = {
  streams: 'no puede por el calendario de sus streams',
  concert: 'no puede compaginarlo con sus conciertos',
  retired: 'está retirado de las batallas',
  melody: 'le perdió el gusto a la compe',
}

/** Líos con freestylers, público y comunidad. */
export const POLEMICAS: Record<string, Redactor> = {
  prep: ({ fid, rival, key }) => ({
    seccion: '🕵️ Polémica', titulo: `Acusan a ${fname(fid)} de usar preparadas`, conCara: true,
    bloques: [
      parrafo(`Tras su victoria contra ${fname(rival)} circulan vídeos que dicen que llevaba rimas preparadas. La comunidad está que arde con los jueces.`),
      { piezas: [negrita('−5% de hype'), ` para ${fname(fid)}, ${fname(rival)} y la próxima jornada de ${ldef(key)!.short}.`], clase: 'neg-v' },
    ],
  }),
  driu: ({ fid, rival }) => ({
    seccion: '🤯 Redes', titulo: 'El público no ha entendido nada', conCara: true,
    bloques: [
      parrafo(`La batalla de ${fname(fid)} contra ${fname(rival)} ha dejado a todo el mundo descolocado.`),
      { piezas: [negrita('−10% de hype'), ' para los dos.'], clase: 'neg-v' },
    ],
  }),
  azuky: ({ key }) => ({
    seccion: '💢 Polémica', titulo: 'Las fans de Azuky se rebelan', conCara: true,
    bloques: [
      parrafo(`Azuky sigue enfadada con tu empresa y sus fans lo han convertido en una campaña en redes contra ${liga(key)}.`),
      { piezas: [negrita(isPandemic() ? '−15% de visitas' : '−15% de taquilla'), ` en las jornadas de ${liga(key)} durante el resto de la temporada.`], clase: 'neg-v' },
    ],
  }),
  trabado: ({ rival, ex, comp }) => ({
    seccion: '😶 Redes', titulo: 'Compare Flow se trabó durante toda la batalla', conCara: true,
    bloques: [parrafo(`En su ${ex ? 'exhibición' : 'batalla'} contra ${fname(rival)} (${comp ?? ''}) no le salió nada: se trabó de principio a fin y sacó un PTB muy bajo.`)],
  }),
  tiago: ({ fid, rival, j }) => ({
    seccion: '💔 Polémica', titulo: `Se filtra que TiagoPZK está con la novia de ${fname(rival)}`, conCara: true,
    bloques: [
      duelo(fid!, rival!),
      parrafo(`Las redes arden. Todo el mundo quiere ver a TiagoPZK y ${fname(rival)} cara a cara.`),
      parrafo('Haz la batalla entre los dos en la ', negrita(`próxima jornada (J${j! + 1})`), ' para aprovechar la polémica: tendrá ', sube('200 de hype'), ' y ', sube('más de 3M de visitas'), '.'),
    ],
  }),
  snub: ({ fid, prev, pos }) => ({
    seccion: '📄 Comunicado', titulo: `${fname(fid)} se queja de que no le has renovado`, conCara: true,
    bloques: [
      parrafo(`"Hice una gran temporada en ${liga(prev!)}: terminé `, negrita(`${pos}º`), '. Me gané mi puesto y la empresa ha decidido no renovarme porque no le ha dado la gana."'),
      nota('La comunidad ya está hablando. Seguro que lo comenta cuando se presente el line up. Está enfadado contigo: esta temporada no aceptará exhibiciones ni ser extraplayer.'),
    ],
  }),
  khan: ({ fid, ex, key }) => ({
    seccion: '📉 Redes', titulo: 'Un regreso decepcionante', conCara: true,
    bloques: [parrafo(ex
      ? `La exhibición de ${fname(fid)} ha sido un desastre. La comunidad no da crédito.`
      : `${fname(fid)} cierra la temporada en ${liga(key)} sin ganar una sola batalla y con 0 puntos. La comunidad no da crédito.`)],
  }),
  sweet: ({ fid, rival }) => ({
    seccion: '😡 Redes', titulo: 'Los fans de Sweet Pain se enfadan', conCara: true,
    bloques: [
      parrafo(`No han digerido la derrota contra ${fname(rival)} y lo están pagando en redes.`),
      { piezas: [negrita('−10% de hype'), ` para ${fname(fid)}.`], clase: 'neg-v' },
    ],
  }),
  local: ({ fid, comp }) => ({
    seccion: '😤 Redes', titulo: 'Los fans se quejan del localismo', conCara: true,
    bloques: [
      parrafo(`${fname(fid)} gana el ${comp === 'fms' ? INTL.name : RB_INT.name} en México y las redes se llenan de quejas: dicen que le favorecieron por jugar en casa.`),
      { piezas: [negrita('−10% de hype'), ` para ${fname(fid)} y para todos los participantes.`], clase: 'neg-v' },
    ],
  }),
  marina: ({ key, j, lost, loss }) => ({
    seccion: '🎙️ Host', titulo: 'Marina se lió con el formato',
    bloques: [
      parrafo(`Marina se confundió con el formato de la J${j! + 1} de ${liga(key)} y alargó el evento más de la cuenta. La gente se fue cansando.`),
      parrafo('Las batallas tuvieron ', baja('−10% de visitas'), ` (${fmtViews(lost ?? 0)} menos · `, baja(`−${money(loss ?? 0)}`), ').'),
    ],
  }),
  cdmx: ({ j, skone }) => ({
    seccion: '🇲🇽 FMS México · Ciudad de México', titulo: 'No dejaron rapear a los extranjeros',
    bloques: [
      parrafo(`En la J${j! + 1} de FMS México, en Ciudad de México, el público no dejó rapear a los extranjeros: abucheos en cada entrada y la grada empujando a los mexicanos de principio a fin.`),
      efecto(false, 'Los mexicanos tuvieron más PTB contra los extranjeros esa jornada.'),
      ...(skone ? [efecto(true, 'Skone se libró: para el público mexicano ya es uno más.')] : []),
    ],
  }),
  porefuse: ({ fid, rival, kind, key }) => ({
    seccion: '⚔️ Vida o muerte', titulo: `${fname(fid)} no jugará el Vida o muerte`, conCara: true,
    bloques: [
      parrafo(`${fname(fid)} ${MOTIVOS_BAJA[kind ?? ''] ?? 'no está interesado en estar en la FMS'} y se baja del Vida o muerte de ${liga(key)}.`),
      efecto(true, `${fname(rival)} se queda en el line up.`),
      ...(isWSF(key) ? [nota(`Como no habrá Vida o muerte, en la J1 ${fname(rival)} tendrá su batalla contra un extraplayer como el resto.`)] : []),
    ],
  }),
}
