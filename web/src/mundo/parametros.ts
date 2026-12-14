import type { Canal, Depto, Puesto, Tier, TipoContrato, TipoPrograma } from './tipos'

/** Todo lo que se puede ajustar de la simulación sin tocar las reglas. */
export const P = {
  version: 3,
  /** Cuánta gente compite a la vez. Los debuts de cada año tiran hacia este número. */
  poblacion: { objetivo: 480, debutsMin: 10, debutsMax: 46 },
  edad: { debutMin: 15, debutMax: 22, pico: 26, declive: 32, retiroMin: 27 },
  /** Interés de un cruce: máximo de cada parte (suman 100), legado que ya es un gran palmarés y cuánto mueve la taquilla y las visitas cada punto por encima de lo normal en su liga. */
  cruces: { max: { nombres: 27, palmares: 18, igualdad: 17, historia: 14, nivel: 10, enJuego: 9, estilos: 5 }, legado: 45, taquilla: 0.01, visitas: 0.015 },
  /** Unders a las que van solos tus talentos: días entre una y otra, cansancio que les frena, rivales entre los que se sortea y premio. */
  salidas: { descanso: 20, cansancio: 60, cercanos: 14, famaMax: 82, premio: 400 },
  desarrollo: {
    ritmo: 0.16, azar: 1.9, declive: 0.28,
    /** Cuánto se separan los atributos entre sí cada año. */
    vaiven: 1.8,
    /** Nivel que mueve una batalla si la gana quien nadie esperaba; a quien pierde le baja esta parte. */
    batalla: 0.9, derrota: 0.85, joven: 24, pesoTier: { GOD: 1.3, S: 1.15, A: 1, B: 0.8, C: 0.5 } as Record<Tier, number>,
    /** Nivel que deja un título, antes de contar lo arriba que se esté. */
    titulo: { GOD: 2.6, S: 2.2, A: 1.8, B: 1.1, C: 0.6 } as Record<Tier, number>,
    /** Lo que suma cada victoria de alguien a quien representas, y cuánto más si llega en racha. */
    victoria: 0.05, racha: 0.12,
  },
  batalla: { azar: 7.5, forma: 0.38, confianza: 0.05, fatiga: 0.09, presion: 9, rivalidad: 3, juez: 4.5, replica: 2.2, sorpresa: 9, historica: 9 },
  elo: { k: 22, peso: { GOD: 1.6, S: 1.35, A: 1.15, B: 1, C: 0.8 } as Record<Tier, number> },
  ranking: { caducidad: 0.45, elo: 0.5, puntos: 0.3, forma: 0.1, consistencia: 0.1 },
  tiers: { cortes: { GOD: 83, S: 70, A: 55, B: 38 }, margen: 3 },
  /** Prestigio: a dónde tiende una competencia según cómo está, y a qué velocidad llega. */
  prestigio: { nivel: 0.34, credibilidad: 0.2, popularidad: 0.14, produccion: 0.12, internacional: 0.1, historia: 0.1, sube: 0.2, baja: 0.16, media: 62, cabeza: 30, atencion: 65 },
  orgs: { min: 12, max: 26, maxComps: 12, quiebraMeses: 8, decisiones: 0.3 },
  publico: { base: 85, techo: 5.1, entrada: { GOD: 44, S: 32, A: 22, B: 14, C: 9 } as Record<Tier, number>, medios: 1.6 },
  noticias: { max: 260, archivo: 2600 },
  /** Tus ligas: días entre mejoras de producción y público por fecha que se supone antes de tener datos. */
  fms: { esperaMejora: 60, sueloElite: 90, pesoTitulo: 1.25, prodBase: 62, prodElite: 84, recuerdo: 0.35, topeMarca: 900000 },
  compania: { candidatos: 9, vidaPropuesta: 28, maxObjetivos: 4, repObjetivo: 5, dineroObjetivo: 3000 },
} as const

export const PUNTOS_TITULO: Record<Tier, number> = { GOD: 1000, S: 600, A: 350, B: 180, C: 70 }
export const LEGADO_TITULO: Record<Tier, number> = { GOD: 26, S: 14, A: 7, B: 3, C: 0.8 }

export const CONTRATOS: Record<TipoContrato, { nombre: string; txt: string; mensual: number; parte: number; excl: boolean; formacion: boolean; promo: boolean; apariciones: number }> = {
  financiero: { nombre: 'Patrocinio económico', txt: 'Le pagas un fijo y luce tu marca. Sin más obligaciones.', mensual: 1, parte: 0.1, excl: false, formacion: false, promo: true, apariciones: 1 },
  desarrollo: { nombre: 'Desarrollo a largo plazo', txt: 'Poco dinero, mucha formación. Ideal para promesas.', mensual: 0.6, parte: 0.2, excl: false, formacion: true, promo: false, apariciones: 1 },
  promocion: { nombre: 'Promoción', txt: 'Trabajas su imagen y te quedas parte de lo que genere.', mensual: 0.75, parte: 0.2, excl: false, formacion: false, promo: true, apariciones: 2 },
  representacion: { nombre: 'Representación', txt: 'Le buscas eventos y cobras comisión. No es exclusivo.', mensual: 0.5, parte: 0.25, excl: false, formacion: false, promo: false, apariciones: 2 },
  exclusiva: { nombre: 'Representación exclusiva', txt: 'Solo trabaja contigo: más caro, pero nadie te lo quita a mitad de contrato.', mensual: 1.5, parte: 0.3, excl: true, formacion: true, promo: true, apariciones: 3 },
  rendimiento: { nombre: 'Por resultados', txt: 'Fijo bajo y comisión baja: casi todo depende de lo que gane.', mensual: 0.35, parte: 0.12, excl: false, formacion: false, promo: false, apariciones: 1 },
  evento: { nombre: 'Colaboración puntual', txt: 'Acuerdo corto: presta su imagen para anunciar lo tuyo.', mensual: 0.9, parte: 0, excl: false, formacion: false, promo: true, apariciones: 1 },
}

export const PROGRAMAS: Record<TipoPrograma, { nombre: string; sube: Partial<Record<string, number>>; semanas: number; costo: number; extra?: 'musica' | 'fama' | 'rep' | 'conf' }> = {
  tecnica: { nombre: 'Técnica', sube: { tecnica: 1, metrica: 0.7 }, semanas: 12, costo: 3200 },
  creatividad: { nombre: 'Creatividad e improvisación', sube: { creatividad: 1, improvisacion: 0.9 }, semanas: 12, costo: 3200 },
  flow: { nombre: 'Flow y musicalidad', sube: { flow: 1.1, metrica: 0.5 }, semanas: 10, costo: 2800 },
  psicologia: { nombre: 'Psicología competitiva', sube: { mentalidad: 1.2, consistencia: 0.8 }, semanas: 10, costo: 3000, extra: 'conf' },
  escena: { nombre: 'Puesta en escena', sube: { escena: 1.3, punchline: 0.3 }, semanas: 8, costo: 2400 },
  medios: { nombre: 'Formación en medios', sube: { escena: 0.4 }, semanas: 6, costo: 2000, extra: 'rep' },
  imagen: { nombre: 'Imagen profesional', sube: { escena: 0.3 }, semanas: 6, costo: 2200, extra: 'fama' },
  musica: { nombre: 'Producción musical', sube: { flow: 0.4 }, semanas: 14, costo: 4200, extra: 'musica' },
  marca: { nombre: 'Marca personal', sube: {}, semanas: 8, costo: 2600, extra: 'fama' },
  comunicacion: { nombre: 'Entrevistas y comunicación', sube: { adaptacion: 0.4 }, semanas: 6, costo: 1800, extra: 'rep' },
}

export const DEPTOS: Record<Depto, { nombre: string; txt: string; esp: string[] }> = {
  ejecutivo: { nombre: 'Dirección', txt: 'Reparte el trabajo: con buena dirección todos rinden más.', esp: ['Estrategia', 'Expansión', 'Operaciones'] },
  marketing: { nombre: 'Marketing', txt: 'Campañas, público y marca. Trae gente a tus FMS y visitas a sus batallas.', esp: ['Redes', 'Streamers', 'Marca'] },
  talento: { nombre: 'Talento', txt: 'Fichajes, contratos y carreras de tus patrocinados.', esp: ['Negociación', 'Ojeo', 'Carreras'] },
  deportivo: { nombre: 'Dirección deportiva', txt: 'Valora el nivel y entrena a tu gente.', esp: ['Análisis', 'Rendimiento', 'Entrenador técnico', 'Psicólogo'] },
  produccion: { nombre: 'Producción', txt: 'Puesta en escena de tus FMS: más nota, más merchandising y cada jornada sale más barata.', esp: ['Logística', 'Escenario', 'Directo'] },
  negocio: { nombre: 'Desarrollo de negocio', txt: 'Busca marcas para cada país, les saca más dinero y cuida las alianzas.', esp: ['Alianzas', 'Internacional', 'Marcas'] },
  finanzas: { nombre: 'Finanzas', txt: 'Presupuestos, préstamos y ahorro en cada jornada.', esp: ['Control', 'Inversión', 'Contratos'] },
  datos: { nombre: 'Datos y mercados', txt: 'Informes de talento más fiables y países donde crecer.', esp: ['Demanda', 'Rivales', 'Ojeo con datos'] },
}

export const PUESTOS: Record<Puesto, { nombre: string; peso: number; salario: number; exp: number }> = {
  asistente: { nombre: 'Asistente', peso: 0.5, salario: 7000, exp: 0 },
  especialista: { nombre: 'Especialista', peso: 0.8, salario: 11000, exp: 2 },
  jefe: { nombre: 'Responsable', peso: 1.1, salario: 17500, exp: 5 },
  director: { nombre: 'Director/a', peso: 1.45, salario: 28000, exp: 9 },
}

export const CANALES: Record<Canal, { nombre: string; jovenes: number; clasicos: number; casuales: number; costo: number; txt: string }> = {
  redes: { nombre: 'Redes sociales', jovenes: 1.3, clasicos: 0.8, casuales: 0.9, costo: 1, txt: 'Barato y joven.' },
  streamers: { nombre: 'Streamers', jovenes: 1.5, clasicos: 0.9, casuales: 0.6, costo: 1.15, txt: 'Llega a quien ya sigue el freestyle.' },
  prensa: { nombre: 'Medios tradicionales', jovenes: 0.4, clasicos: 0.9, casuales: 1.3, costo: 1.3, txt: 'Da credibilidad y público casual.' },
  influencers: { nombre: 'Influencers', jovenes: 1.2, clasicos: 0.4, casuales: 1.2, costo: 1.25, txt: 'Mucho ruido, poca fidelidad.' },
  calle: { nombre: 'Publicidad local', jovenes: 0.8, clasicos: 1.2, casuales: 0.8, costo: 0.7, txt: 'Solo en la ciudad, pero llena plazas.' },
  internacional: { nombre: 'Promoción internacional', jovenes: 0.9, clasicos: 1, casuales: 0.7, costo: 1.6, txt: 'Abre la marca a otros países.' },
  alianza: { nombre: 'Colaboración con eventos', jovenes: 1, clasicos: 1.4, casuales: 0.5, costo: 0.9, txt: 'Público de otras competencias.' },
}

/** La cima de la FMS. Las puertas son las del juego de siempre: estrellas para World Series, ligas para el Internacional. */
export const ELITE = [
  { clave: 'fms_ws', nombre: 'FMS World Series', txt: 'Los mejores del mundo en una sola liga, cada jornada en un país.', pide: 'estrellas', de: 5 },
  { clave: 'fms_internacional', nombre: 'FMS Internacional', txt: 'Los mejores de cada liga nacional, a una noche y con una sola corona.', pide: 'ligas', de: 4 },
] as const
