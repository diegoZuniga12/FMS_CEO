/** Formas de los datos del juego que usan las pantallas. Se amplían según se pasan pantallas a Vue. */
import type { Mundo } from './mundo/tipos'


export interface Freestyler {
  id: string
  name: string
  country: string
  nivel: number
  fama: number
  hype?: number
  style?: string
  photo?: string | null
  custom?: boolean
  /** No se enseña en el juego, solo en el modo desarrollador. */
  legend?: boolean
  cid?: string
  demand?: { year: number; good: boolean }
}

/** Competidor de la base de datos del menú (no de una partida). */
export interface Competidor {
  key: string
  name: string
  country: string
  nivel: number
  fama: number
  style: string
  photo?: string | null
  custom?: boolean
  edited?: boolean
  cid?: string
  mfu?: boolean
  rb?: boolean
  base?: { nivel: number; fama: number; style: string; mfu: boolean }
}

export interface Patrocinador {
  id: string
  name: string
  amount: number
  stars: number
  bg: string
  fg: string
  cat?: string
  lockSeason?: number
}

/** Persona del staff: host, DJ o jurado. */
export interface Staff {
  name: string
  cost: number
  country?: string
  photo?: string | null
  txt?: string
  likes?: string[]
  fs?: boolean
  custom?: boolean
  jid?: string
}

/** Detalle de una batalla puntuada: notas (s), voto de cada juez (v), mano alzada si hubo réplica (h). */
export interface DetalleBatalla {
  s: string
  v: string
  h?: [number, number] | null
  f?: string
}

export interface VidaOMuerte {
  m?: Batalla
  winner?: string | null
  a: string | null
  b: string | null
  auto?: boolean
  done?: boolean
}

export interface Batalla {
  id: string
  a: string
  b: string | null
  result: { winner: string; loser?: string; tiebreak?: boolean } | null
  /** Contra un extraplayer. */
  ep?: boolean
  postponed?: boolean
  recup?: boolean
  recupDay?: number | null
  views?: number
  /** Comentario corto del resultado. */
  lb?: string
  /** Detalle para volver a ver la jornada. */
  d?: DetalleBatalla
  /** Vida o muerte, o exhibición. */
  po?: boolean
  ex?: boolean
}

export interface Exhibicion {
  a: string
  b: string
  cost: number
  m?: Batalla
}

/** Sustituye a una batalla aplazada. */
export interface ExhibicionObligada {
  a: string
  b: string
  missing: string
  m?: Batalla
}

export interface Tuit {
  /** Cuenta, nombre y país de quien lo escribe, y si está verificado. */
  h: string
  n: string
  c: string | null
  v?: boolean
  img?: string | null
  text: string
  likes: number
  rts: number
  cm?: number | null
  min?: number
  /** Ficha o cruce que comenta: sale justo después. */
  at: number
}

/** Publicación en redes que se puede volver a abrir, y lo que cambia según la reacción. */
export interface Revelacion {
  shown?: boolean
  delta: number
  tweets: Tuit[]
}

export interface RevelacionLineUp extends Revelacion {
  order: string[]
}

export interface RevelacionCruces extends Revelacion {
  items: {
    a: string
    b: string
    /** Vida o muerte, exhibición o extraplayer. */
    po?: boolean
    ex?: boolean
    ep?: boolean
    /** Juega quien gane el «Vida o muerte». */
    vmA?: boolean
    vmB?: boolean
  }[]
}

export interface TuitsCampeon {
  id: string
  /** «campeón» o «campeona». */
  cw: string
  titles: number
  streak: number
  shown?: boolean
  tweets: Tuit[]
}

/** Logro, del dispositivo y no de una partida. */
export interface Logro {
  id: string
  name: string
  desc: string
  pts?: number
  /** Los de conseguir estrellas en un modo de juego. */
  mode?: string
  stars?: number
  icon?: string
  /** Imagen para donde no hay iconos. */
  img?: string
  hidden?: boolean
}

export interface Liga {
  key: string
  competitors: string[]
  contracts: Record<string, number>
  blocked: string[]
  prevRoster: string[]
  dates: number[]
  played: number
  finished: boolean
  finalStandings?: string[] | null
  hype: number
  /** Interés que tenían los cruces de cada jornada ya jugada. */
  interes?: number[]
  dj: string | null
  venues?: Record<number, string>
  fuDate?: number | null
  fu?: FmsUnder
  asc?: { src?: string; noUp?: boolean }
  ascUp?: string | null
  ascTie?: string[] | null
  po?: VidaOMuerte | null
  po2?: VidaOMuerte | null
  poDef?: string
  poDef2?: string
  poDefPos?: number[]
  rounds: Batalla[][]
  /** Orden en que se enseñan las batallas de cada jornada, y las jornadas ya enseñadas. */
  ord?: Record<number, [indice: number, hype: number][]>
  shown?: Record<number, boolean>
  manual?: boolean
  confirmed?: Record<number, boolean>
  champTw?: TuitsCampeon
  lu?: RevelacionLineUp
  pv?: Record<number, RevelacionCruces>
  mvps?: Record<number, { id: string; pts: number }>
  exhib?: Record<number, Exhibicion>
  /** Los que se han bajado y hay que sustituir. */
  pendingRep?: string[]
  fexhib?: Record<number, ExhibicionObligada>
  wsSede?: Record<number, string>
}

/** Torneo a eliminación directa y cómo acabó. */
export interface Eliminatoria {
  played?: boolean
  bracket?: { rounds: Batalla[][]; third: Batalla } | null
  champion?: string | null
  runnerUp?: string | null
  third?: string | null
}

/** Competición under externa. Las de batallas sueltas (MFU) no tienen cuadro. */
export interface TorneoUnder extends Eliminatoria {
  key: string
  day: number
  n?: number
  participants?: string[]
  battles?: Batalla[]
  presented?: boolean
}

export interface TorneoRedBull extends Eliminatoria {
  key: string
  day: number
  participants: string[]
  /** Los que entran por haber hecho podio el año anterior. */
  seeds: string[]
}

export interface InternacionalRedBull extends Eliminatoria {
  day: number
  voteDay: number
  sede: string
  voted?: boolean
  /** Votación de comodines: quiénes podían salir, a quién votaste y quién salió. */
  candidates: string[]
  userVotes: string[]
  votedIn: string[]
  qualifiers: string[]
  /** Por qué se clasificó cada uno. */
  reasons: Record<string, string>
}

export interface Competicion {
  key: string
  name: string
  /** fms, intl, rb, rbi (Red Bull Internacional), under o fu (FMS Under). */
  kind: string
}

/** FMS Under de una liga: el campeón asciende. */
export interface FmsUnder {
  played?: boolean
  champion: string
  runnerUp?: string | null
  third?: string | null
  participants?: string[]
  views?: number
  money?: number
  bracket?: { rounds: Batalla[][] } | null
}

/** Fila de la clasificación de una liga. */
export interface Puesto {
  id: string
  pj: number
  v: number
  vr: number
  dr: number
  d: number
  ptb: number
  pts: number
}

/** Cuentas con las que se cerró una temporada. */
export interface ResumenTemporada {
  starsBefore: number
  starsAfter: number
  /** Por qué cambió (o no) la estrella: up, bigloss, loss… */
  starWhy?: string | null
  avgHype: number
  repDelta: number
  income: number
  views: number
  sponsors: number
  salaries: number
  production: number
  emptyMonths: number
  lost?: boolean
  /** Lo que costaba el line up más barato, si la caja no llegaba. */
  noLU?: number
}

/** Cosas que pasan durante la temporada. Cada `type` usa solo algunos campos. */
export interface EventoUnico {
  id: string
  type: string
  /** Liga o competición. */
  key: string
  day: number
  /** Protagonista y, si lo hay, el otro. */
  fid?: string
  rival?: string
  done?: boolean
  /** Jornada y batalla. */
  j?: number
  mi?: number
  a?: string
  b?: string
  good?: boolean
  kind?: string
  sub?: string
  comp?: string
  /** Qué texto toca de los varios que hay. */
  v?: number
  why?: string
  /** Visitas antes y después, y lo que cambian las cuentas. */
  before?: number
  extra?: number
  lost?: number
  inc?: number
  loss?: number
  edit?: number
  /** En una exhibición. */
  ex?: boolean
  /** Baja: día de la jornada y batallas que se aplazan. */
  jday?: number
  mis?: number[]
  /** Ascenso que no se llega a hacer: quién entra en su lugar. */
  ascRep?: string
  /** Liga de antes y puesto en que quedó. */
  prev?: string
  pos?: number
  /** Fuera de su país: 1 si le fue bien; y si además descendió. */
  res?: number
  rel?: boolean
  skone?: boolean
  /** Ciudades y sedes. */
  city?: string
  idx?: number
  fx?: string[]
  from?: string
  opts?: string[]
  /** Chats de WhatsApp: cuál se está leyendo y qué pasa al acabar. */
  chats?: { fid: string; msgs: { w: 'them' | 'me' | 'sys'; t: string }[] }[]
  ci?: number
  stage?: string
  /** Visitas de después; en los chats, «replace» si luego hay que buscar sustituto. */
  after?: number | 'replace'
  newSal?: number
}

/** Lo que dice la comunidad de los invitados a una exhibición. */
export interface OpinionComunidad {
  key: string
  j: number
  day: number
  ids: string[]
  good: boolean[]
  /** Ya está en otra liga. */
  lk?: boolean[]
  /** Fama que gana, y si también sube de nivel. */
  fg?: number[]
  lv?: boolean[]
  /** Era un extraplayer, y contra quién. */
  ep?: boolean
  vs?: string
}

/** Un streamer opina de una jornada. */
export interface OpinionStreamer {
  key: string
  j: number
  day: number
  who: string
  good: boolean
  /** Si es buena: [a, b, visitas antes, después]. Si es mala: [id, hype antes, después]. */
  rows: [string, string, number, number][] | [string, number, number][]
  hrows?: [string, number, number][]
  extra?: number
  loss?: number
  shield?: boolean
}

export interface Noticia {
  day: number
  type: string
  text: string
}

export interface Temporada {
  number: number
  year: number
  phase: 'pre' | 'live' | 'done'
  day: number
  format: string
  activeKeys: string[]
  leagues: Record<string, Liga>
  intlEnabled: boolean
  intl: Eliminatoria & {
    sede?: string | null
    date: number | null
    note?: string
    champTw?: TuitsCampeon
    lu?: RevelacionLineUp
  }
  defendingChampion?: string | null
  rb: {
    drawn?: boolean
    /** Podio del Internacional anterior: entran directos a este. */
    interPodium: string[]
    events: TorneoRedBull[]
    inter: InternacionalRedBull
  }
  under?: TorneoUnder[]
  fin: { income: number; salaries: number; production: number }
  log: Noticia[]
  skipUnder?: boolean
  asc?: { mode: string; vom?: boolean }
  /** Los que patrocina Rodrigo Quesada. */
  teamRQ?: { ids: string[] }
  /** Solo en temporadas terminadas. */
  summary?: ResumenTemporada
  newSponsorOffers?: number
}

export interface Empresa {
  name: string
  stars: number
  money: number
  reputation: number
  /** Año de la bancarrota, y si ya se enseñó ese final. */
  lost?: number
  lostSeen?: boolean
}

/** Lo que se está viendo y los borradores de los formularios. Las claves por liga son dinámicas («sf_fms_espana»). */
export type EstadoUi = Record<string, any>

export interface Estado {
  company: Empresa | null
  freestylers: Freestyler[]
  seasons: Temporada[]
  view: { name: string; params: Record<string, any> }
  ui: EstadoUi
  /** Lo que pasa fuera de tus FMS y tu compañía (src/mundo). */
  mundo?: Mundo
}
