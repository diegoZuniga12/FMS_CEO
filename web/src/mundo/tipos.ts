/**
 * El mundo del freestyle: todo lo que pasa fuera de tus FMS y lo que haces con tu compañía.
 * Son datos planos (se guardan tal cual en la partida). Los freestylers NO se duplican: aquí solo está
 * su carrera, unida por id al freestyler de siempre (`nivel`, `fama` y `hype` siguen viviendo allí).
 * Las escalas sin unidad van de 0 a 100. Los días absolutos son `año * 366 + día`.
 */

export const ATRIBUTOS = ['tecnica', 'punchline', 'flow', 'metrica', 'creatividad', 'adaptacion', 'consistencia', 'escena', 'improvisacion', 'mentalidad'] as const
export type Atributo = (typeof ATRIBUTOS)[number]
export type Atributos = Record<Atributo, number>

export type Personalidad = 'ambicioso' | 'leal' | 'rebelde' | 'profesional' | 'mediatico' | 'purista'
export type Meta = 'gloria' | 'dinero' | 'musica' | 'respeto' | 'internacional'
export type Etapa = 'promesa' | 'emergente' | 'consolidado' | 'elite' | 'veterano' | 'retirado'
export type Tier = 'GOD' | 'S' | 'A' | 'B' | 'C'
export type Identidad = 'profesional' | 'underground' | 'prestigiosa' | 'juvenil' | 'espectaculo' | 'tecnica' | 'equipos' | 'tradicional' | 'experimental'
export type Formato = 'eliminacion' | 'liga' | 'equipos' | 'cartelera'

/** Lo que el juego de siempre guarda de cada freestyler. */
export interface Persona {
  id: string
  name: string
  country: string
  nivel: number
  fama: number
  hype?: number
  style?: string
  legend?: boolean
  photo?: string | null
  /** Año en que dejó de competir. */
  retirado?: number
  /** Tiene exclusividad con otra organización hasta ese año (incluido): no puede fichar por tus FMS. */
  exclusivo?: { org: string; hasta: number; cedido?: boolean }
  /** Contrato de representación contigo: cobra menos en tus ligas. */
  patrocinado?: boolean
  custom?: boolean
  /** Nacido en la simulación. */
  nuevo?: boolean
}

export interface Hito { a: number; d: number; tipo: 'debut' | 'titulo' | 'final' | 'podio' | 'sorpresa' | 'contrato' | 'musica' | 'retiro' | 'salon' | 'irrupcion' | 'lesion' | 'regreso'; txt: string; c?: string; peso?: number }

/** Un año de carrera: año, nivel, fama, batallas, victorias, títulos y Elo al cerrarlo. */
export type AnioCarrera = [a: number, nivel: number, fama: number, b: number, v: number, t: number, elo: number]

export type Oficio = 'juez' | 'streamer' | 'host' | 'entrenador' | 'organizador' | 'musica' | 'comentarista' | 'ojeador' | 'manager' | 'empleado'

export interface Carrera {
  id: string
  nace: number
  pot: number
  at: Atributos
  /** Último `nivel` acordado con el juego: si cambia por otro lado, los atributos se ajustan. */
  sync: number
  forma: number
  conf: number
  mot: number
  fat: number
  exp: number
  rep: number
  per: Personalidad
  meta: Meta
  ident: Identidad
  musica: { n: number; oy: number; foco: number }
  baja?: { hasta: number; que: string }
  elo: number
  /** Puntos de ranking: caducan poco a poco cada año. */
  pts: number
  /** Temporada en curso. */
  t: { b: number; v: number; ti: number; pr: number; ev: number; racha: number }
  anios: AnioCarrera[]
  hitos: Hito[]
  /** Nivel y fama con los que empezó. */
  ini?: [nivel: number, fama: number]
  /** Atributos al cerrar el año anterior, para ver en qué ha cambiado. */
  ref?: { a: number; at: Atributos }
  /** Lo que ya había hecho antes de empezar la partida. */
  base: number
  /** Representación con otra organización. */
  rep_org?: { org: string; hasta: number; excl: boolean }
  ult: number
  retiro?: { a: number; motivo: string; oficio: Oficio; donde?: string }
  salon?: number
  origen?: string
  /** Sale en el historial de tus ligas o de Red Bull: no se puede olvidar. */
  fijo?: boolean
  /** Años cerrados en el top 10 y mejor puesto. */
  top?: { anios: number; mejor: number }
}

/** Combate compacto: a, b, quién gana (w), notas, ronda, marcas, por qué ganó (por) y qué le falló al otro (ea). */
export interface Combate { a: string; b: string; w: string; pa: number; pb: number; r: string; replica?: boolean; sorpresa?: boolean; polemica?: boolean; historica?: boolean; votos?: string; por?: string[]; ea?: string[] }

export interface FilaHistoria { a: number; camp?: string; sub?: string; eq?: string; prest: number; pop: number; asist: number; saldo: number; nota: number; ciudad: string; tier: Tier }

export interface PlanEdicion {
  ciudad: string
  aforo: number
  entrada: number
  bolsa: number
  produccion: number
  marketing: number
  jueces: string[]
}

export interface Edicion {
  a: number
  dias: number[]
  i: number
  ciudad: string
  aforo: number
  parts: string[]
  nego: string[]
  bats: Combate[]
  tabla?: Record<string, [pj: number, v: number, dif: number]>
  camp?: string
  sub?: string
  equipo?: string
  jueces: string[]
  asist: number
  ing: number
  gas: number
  nota: number
  fin: boolean
  convocada: boolean
  /** Ya te han preguntado por tu gente, y a quién has dejado ir. */
  pedido?: boolean
  permiso?: string[]
  plan?: PlanEdicion
  cancelada?: string
  demanda?: number
}

export interface Competencia {
  id: string
  nombre: string
  siglas: string
  color: string
  org: string
  /** Sin país: internacional. */
  pais: string | null
  paises?: string[]
  ciudad: string
  ident: Identidad
  formato: Formato
  plazas: number
  /** La juega el motor de siempre (FMS, Red Bull, under): aquí solo se registra lo que pasó. */
  enlace?: string
  fundada: number
  prest: number
  pop: number
  cred: number
  prod: number
  nivel: number
  tier: Tier
  bolsa: number
  mes: number
  fechas: number
  activa: boolean
  cerrada?: { a: number; por: string }
  propia?: boolean
  edadMax?: number
  audiencia: Record<Segmento, number>
  causas: string[]
  hist: FilaHistoria[]
  ed?: Edicion
  /** Último día en que pagaste una mejora de producción. */
  mejora?: number
}

export type TipoOrg = 'promotora' | 'liga' | 'agencia' | 'colectivo'
export type Estrategia = 'expansion' | 'prestigio' | 'rentabilidad' | 'cantera' | 'raices' | 'espectaculo'

export interface Organizacion {
  id: string
  nombre: string
  siglas: string
  color: string
  pais: string
  tipo: TipoOrg
  estr: Estrategia
  caja: number
  prest: number
  pop: number
  fiab: number
  fundada: number
  /** Calidad de su gente: gestión, marketing y parte deportiva. */
  staff: { ges: number; mkt: number; dep: number }
  rel: Record<string, number>
  /** A quién representa. */
  talento: string[]
  objetivo: string
  fuerte: string
  debil: string
  activa: boolean
  cerrada?: { a: number; por: string }
  /** Meses seguidos en números rojos. */
  rojos: number
  hitos: { a: number; txt: string }[]
  mercados: string[]
  /** Balance de cada año. */
  /** La caja al cerrar cada año. */
  balances: [a: number, caja: number][]
  fundador?: string
}

export type Segmento = 'jovenes' | 'clasicos' | 'casuales'

/** Público de un país. */
export interface Mercado {
  pais: string
  pob: number
  interes: number
  compra: number
  saturacion: number
  seg: Record<Segmento, { peso: number; estilo: string; eng: number; comp?: string; idolo?: string }>
  ev: number
}

export interface Marca {
  id: string
  nombre: string
  sector: string
  bg: string
  fg: string
  ppto: number
  busca: 'exposicion' | 'prestigio' | 'cantera' | 'internacional' | 'pais'
  pais?: string
  exigencia: number
}

export interface Patrocinio {
  id: string
  marca: string
  /** Organización rival. Las marcas de la FMS no están aquí: cada país tiene las suyas en sus huecos de patrocinio. */
  de: string
  anual: number
  desde: number
  hasta: number
}

export interface Streamer {
  id: string
  nombre: string
  pais: string
  aud: number
  crec: number
  contenido: 'analisis' | 'reaccion' | 'humor' | 'polemica'
  per: 'critico' | 'entusiasta' | 'neutral' | 'provocador'
  cred: number
  conoc: number
  gustos: string[]
  interes?: string
  op: Record<string, number>
  racha: number
  deFs?: string
}

export interface Reaccion { abs: number; s: string; tono: number; txt: string; por: string; f?: string; c?: string }

export interface Juez {
  id: string
  nombre: string
  pais: string
  exp: number
  rep: number
  cons: number
  gustos: string[]
  sesgo?: string
  costo: number
  pol: number
  deFs?: string
}

export type TipoNoticia = 'competencia' | 'fichaje' | 'talento' | 'retiro' | 'negocio' | 'crisis' | 'polemica' | 'record' | 'medios' | 'empresa' | 'musica'
export interface Noticia { abs: number; tipo: TipoNoticia; imp: 1 | 2 | 3; txt: string; f?: string; c?: string; o?: string }

/** Historial de un cruce: victorias de cada uno, último día y tipo de relación. */
export interface Duelo { a: string; b: string; va: number; vb: number; ult: number; riv: number; tipo?: 'amigos' | 'rivales' | 'mentor' | 'respeto' | 'conflicto' | 'clasico'; pol?: number }

/* ---------- tu compañía ---------- */

export type Depto = 'ejecutivo' | 'marketing' | 'talento' | 'deportivo' | 'produccion' | 'negocio' | 'finanzas' | 'datos'
export type Autonomia = 'manual' | 'recomienda' | 'delega'
export type Puesto = 'asistente' | 'especialista' | 'jefe' | 'director'

export interface Empleado {
  id: string
  nombre: string
  pais: string
  depto: Depto
  puesto: Puesto
  hab: number
  pot: number
  exp: number
  salario: number
  mot: number
  rep: number
  carga: number
  rend: number
  esp: string
  desde: number
  formacion?: number
  deFs?: string
  fallos: number
}

export type TipoContrato = 'financiero' | 'desarrollo' | 'promocion' | 'representacion' | 'exclusiva' | 'rendimiento' | 'evento'

export interface Contrato {
  id: string
  f: string
  tipo: TipoContrato
  desde: number
  hasta: number
  mensual: number
  excl: boolean
  /** Parte de sus premios que se queda la compañía (0 a 1). */
  parte: number
  apariciones: number
  hechas: number
  formacion: boolean
  promo: boolean
  objetivo?: { nivel: number }
  rescision: number
  renueva: boolean
  sat: number
  invertido: number
  ganado: number
  /** Última under a la que fue por su cuenta. */
  salida?: { abs: number; txt: string }
}

export type TipoPrograma = 'tecnica' | 'creatividad' | 'flow' | 'psicologia' | 'escena' | 'medios' | 'imagen' | 'musica' | 'marca' | 'comunicacion'
export interface Programa { id: string; f: string; tipo: TipoPrograma; calidad: 1 | 2 | 3; inicio: number; fin: number; costo: number; entrenador?: string; avance: number }

export interface Ojeo { id: string; pais: string; fuente: string; fin: number; costo: number }
export interface Informe { f: string; nivel: [number, number]; pot: [number, number]; fiab: number; abs: number; fuente: string; nota: string }

export type Canal = 'redes' | 'streamers' | 'prensa' | 'influencers' | 'calle' | 'internacional' | 'alianza'
export interface Campana {
  id: string
  nombre: string
  canal: Canal
  objetivo: 'evento' | 'marca' | 'talento'
  ref?: string
  pais: string
  seg: Segmento
  ppto: number
  ini: number
  fin: number
  esperado: number
  alcance: number
  cerrada?: string
}

export type TipoAlianza = 'participacion' | 'conjunto' | 'gira' | 'produccion' | 'exclusiva' | 'promocion' | 'medios' | 'cantera'
export interface RelacionCia { v: number; conf: number; contacto: boolean; tratos: { tipo: TipoAlianza; hasta: number }[]; hist: { abs: number; txt: string; d: number }[]; ult?: number }

export type TipoPropuesta = 'alianza' | 'invitacion' | 'tanteo' | 'renovacion' | 'aumento' | 'contraoferta' | 'permiso'
export interface Propuesta { id: string; tipo: TipoPropuesta; abs: number; vence: number; titulo: string; txt: string; d: Record<string, unknown> }

export interface Accion { tipo: string; args: unknown[] }
export interface Recomendacion { id: string; depto: Depto; titulo: string; por: string; conf: number; accion: Accion; costo?: number; imp: 1 | 2 | 3 }

/** Una meta opcional: no caduca ni castiga. `premio` es la dificultad, de 1 a 5. */
export interface Objetivo { id: string; tipo: string; txt: string; meta: number; ref?: string; desde: number; premio: number; ini: number; estado?: 'cumplido' }

export const CATEGORIAS = ['patrocinios', 'taquilla', 'medios', 'merchandising', 'comisiones', 'prestamos', 'fichajes', 'salarios', 'contratos', 'formacion', 'ojeo', 'marketing', 'eventos', 'premios', 'viajes', 'produccion', 'expansion', 'deuda', 'otros', 'objetivos'] as const
export type Categoria = (typeof CATEGORIAS)[number]
/** Un mes de cuentas de la FMS entera: lo que dejan y cuestan las ligas, y lo que hace la compañía por ellas. */
export interface Mes { a: number; m: number; in: Partial<Record<Categoria, number>>; out: Partial<Record<Categoria, number>> }

/** Lo que el motor de siempre ya lleva apuntado esta temporada. Con la diferencia se rellena el libro. */
export interface CorteMotor { a: number; income: number; views: number; sponsors: number; salaries: number; production: number }
/** Lo que lleva una liga este año y no guarda el motor de siempre. */
export interface CuentaLiga { a: number; taquilla: number; patrocinio: number; produccion: number; merch: number }

export interface Compania {
  prest: number
  perfil: { fiab: number; agr: number; cantera: number; prod: number }
  deptos: Record<Depto, { modo: Autonomia; prioridad: number }>
  personal: Empleado[]
  candidatos: Empleado[]
  contratos: Contrato[]
  /** Gente tuya que puede competir fuera sin preguntarte cada vez. */
  permisos?: string[]
  /** Representados a los que has pedido que no compitan fuera de momento. */
  quietos?: string[]
  programas: Programa[]
  ojeos: Ojeo[]
  informes: Informe[]
  campanas: Campana[]
  rel: Record<string, RelacionCia>
  bandeja: Propuesta[]
  recs: Recomendacion[]
  descartadas: string[]
  objetivos: Objetivo[]
  prestamos: { id: string; total: number; resta: number; cuota: number; interes: number }[]
  libro: Mes[]
  corte?: CorteMotor
  /** Día en que el equipo podrá ir a por otra marca. */
  busqueda?: number
  /** Por clave de liga. */
  cuentas: Record<string, CuentaLiga>
  sedes: string[]
  hitos: { abs: number; txt: string }[]
  /** Seguidores de tu marca por país. */
  marca: Record<string, number>
  /** Gente que no quiere hablar contigo hasta ese día. */
  vetos: Record<string, number>
}

export interface Record_ { clave: string; txt: string; valor: number; f?: string; c?: string; a: number }

export interface Mundo {
  v: number
  azar: number
  n: number
  abs: number
  inicio: number
  carreras: Record<string, Carrera>
  orgs: Organizacion[]
  comps: Competencia[]
  mercados: Mercado[]
  marcas: Marca[]
  patrocinios: Patrocinio[]
  streamers: Streamer[]
  reacciones: Reaccion[]
  jueces: Juez[]
  duelos: Record<string, Duelo>
  noticias: Noticia[]
  archivo: Noticia[]
  records: Record_[]
  salon: { f: string; a: number; legado: number }[]
  rankings: { a: number; top: [id: string, pts: number][] }[]
  cia: Compania
  /** Resultados del motor de siempre que ya se han contado. */
  vistos: Record<string, number>
  /** Cuánta gente compite en cada país al empezar: los debuts tiran hacia ahí. */
  cuotas: Record<string, number>
  /** Año que ya está programado. */
  planeado: number
  /** Pulso del mundo al cerrar cada año: sirve para vigilar el equilibrio. */
  pulso: { a: number; activos: number; debuts: number; retiros: number; orgs: number; comps: number; caja: number; nivel: number; tiers: string }[]
}

/** Una marca en una liga tuya, o una oferta esperando hueco. */
export interface MarcaFms { id: string; nombre: string; sector: string; bg: string; fg: string; monto: number; efecto: string; activo: boolean }
/** Lo que el mundo puede preguntar y pedir a las FMS del motor de siempre. */
export interface Fms {
  pretemporada: boolean
  pandemia: boolean
  huecos: number
  marcas: (clave: string) => (MarcaFms | null)[]
  ofertas: (clave: string) => MarcaFms[]
  /** La marca pone su oferta encima de la mesa. Nulo si no puede ser. */
  pedirOferta: (marca: string) => MarcaFms | null
  quitarOferta: (marca: string) => void
  colocar: (clave: string, hueco: number, id: string) => Resultado
  hype: (clave: string) => number | null
  /** Taquilla más visitas, y lo gastado en fichajes, voz, jurado y DJ. */
  dinero: (clave: string) => { entradas: number; fichajes: number }
}

/** Todo lo que necesita una regla del mundo: los datos, la gente y la caja de la empresa. */
export interface Ctx {
  m: Mundo
  gente: Persona[]
  retirados: Persona[]
  empresa: { name: string; stars: number; money: number; reputation: number; mode?: string; infinite?: boolean }
  anio: number
  dia: number
  persona: (id: string) => Persona | undefined
  nuevoId: (prefijo: string) => string
  /** Liga tuya en la que está fichado esta temporada. */
  enMisLigas: (id: string) => string | null
  /** Días con algo importante de tus FMS o de Red Bull: nadie programa encima. */
  ocupados: ReadonlySet<number>
  /** Competencias que esta temporada juega el motor de siempre. */
  enlazadas: ReadonlySet<string>
  fms: Fms
  /** Ligas nacionales que puedes llevar con tus estrellas. */
  cupoLigas: number
}

export interface Resultado { ok: boolean; txt: string }
