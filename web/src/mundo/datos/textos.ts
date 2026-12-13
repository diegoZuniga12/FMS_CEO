import type { Identidad, Personalidad, Streamer } from '../tipos'

export const IDENTIDADES: Record<Identidad, { nombre: string; txt: string; gusta: Personalidad[] }> = {
  profesional: { nombre: 'Profesional', txt: 'Reglas claras, calendario fijo y buenos sueldos.', gusta: ['profesional', 'ambicioso'] },
  underground: { nombre: 'Underground', txt: 'Calle, cercanía y cero postureo.', gusta: ['rebelde', 'purista'] },
  prestigiosa: { nombre: 'Prestigiosa', txt: 'Un título que pesa en el palmarés.', gusta: ['ambicioso', 'profesional'] },
  juvenil: { nombre: 'Cantera', txt: 'Escaparate para quienes empiezan.', gusta: ['leal', 'ambicioso'] },
  espectaculo: { nombre: 'Espectáculo', txt: 'Luces, invitados y mucho ruido.', gusta: ['mediatico'] },
  tecnica: { nombre: 'Técnica', txt: 'El nivel por encima del show.', gusta: ['purista', 'profesional'] },
  equipos: { nombre: 'Por equipos', txt: 'Países enfrentados.', gusta: ['leal', 'mediatico'] },
  tradicional: { nombre: 'Histórica', txt: 'Años de historia y leyendas.', gusta: ['purista', 'leal'] },
  experimental: { nombre: 'Experimental', txt: 'Formatos que nadie más se atreve a probar.', gusta: ['rebelde', 'mediatico'] },
}

export const FORMATOS = { eliminacion: 'Eliminación directa', liga: 'Liga todos contra todos', equipos: 'Por equipos de país', cartelera: 'Cartelera de cruces' } as const
export const PERSONALIDADES: Record<Personalidad, string> = {
  ambicioso: 'Ambición', leal: 'Lealtad', rebelde: 'Rebeldía', profesional: 'Profesionalidad', mediatico: 'Tirón mediático', purista: 'Purismo',
}
export const METAS = { gloria: 'Ganar lo más grande', dinero: 'Vivir bien de esto', musica: 'Hacer carrera musical', respeto: 'Respeto de la escena', internacional: 'Triunfar fuera de su país' } as const
export const ETAPAS = { promesa: 'Promesa', emergente: 'En ascenso', consolidado: 'Trayectoria consolidada', elite: 'Élite', veterano: 'Veteranía', retirado: 'Retirada' } as const
export const OFICIOS = {
  juez: 'jurado', streamer: 'streamer', host: 'host', entrenador: 'entrenador', organizador: 'organizador de eventos', musica: 'artista musical', comentarista: 'comentarista', ojeador: 'ojeador de talento', manager: 'representante', empleado: 'ejecutivo en la industria',
} as const
export const NOMBRE_ATRIBUTO = {
  tecnica: 'Técnica', punchline: 'Punchline', flow: 'Flow', metrica: 'Métrica', creatividad: 'Creatividad', adaptacion: 'Adaptación', consistencia: 'Regularidad', escena: 'Escena', improvisacion: 'Improvisación', mentalidad: 'Mentalidad',
} as const
export const ESTRATEGIAS = { expansion: 'Expansión', prestigio: 'Prestigio', rentabilidad: 'Rentabilidad', cantera: 'Cantera', raices: 'Raíces', espectaculo: 'Espectáculo' } as const
export const TIPOS_ORG = { promotora: 'Promotora', liga: 'Organización de ligas', agencia: 'Agencia de talento', colectivo: 'Colectivo under' } as const

export const NOMBRES = ['Lucía', 'Mateo', 'Valeria', 'Diego', 'Camila', 'Andrés', 'Sofía', 'Javier', 'Renata', 'Tomás', 'Paula', 'Emilio', 'Daniela', 'Bruno', 'Marina', 'Iván', 'Carla', 'Hugo', 'Elena', 'Rafael', 'Julieta', 'Óscar', 'Noelia', 'Gonzalo', 'Ximena', 'Nicolás', 'Alba', 'Ramiro', 'Irene', 'Sebastián', 'Abril', 'Fabián'] as const
export const APELLIDOS = ['Ortega', 'Salinas', 'Quiroga', 'Vidal', 'Robles', 'Montes', 'Lozano', 'Ibáñez', 'Carrasco', 'Peralta', 'Navarro', 'Cordero', 'Villalba', 'Espinoza', 'Arce', 'Medina', 'Rivas', 'Soler', 'Figueroa', 'Duarte', 'Cano', 'Zamora', 'Bravo', 'Luna', 'Pizarro', 'Serrano', 'Aguirre', 'Molina', 'Paredes', 'Gallardo', 'Ferrer', 'Rojas'] as const

/** Trozos para bautizar organizaciones, competencias y freestylers que nacen durante la partida. */
export const PIEZAS_ORG = ['Barrio Alto', 'Línea 9', 'Micro Abierto', 'Asfalto', 'Verso Libre', 'Doble Tempo', 'Cuatro Cuartos', 'La Esquina', 'Ruta Norte', 'Contrabajo', 'Kilómetro Cero', 'Cemento', 'Sala Roja', 'Punto Ciego', 'Última Barra', 'Alta Tensión', 'Golpe Bajo', 'Costa Brava', 'Marea', 'Distrito Rap', 'Tercer Round', 'Sin Guion', 'Boca a Boca', 'Nueva Escuela'] as const
export const PIEZAS_COMP = ['Copa', 'Batalla', 'Torneo', 'Noche', 'Clásico', 'Desafío'] as const
export const COLORES = ['#C0392B', '#D35400', '#B8860B', '#1E8449', '#117A65', '#1F618D', '#6C3483', '#943126', '#2E4053', '#A04000', '#0E6655', '#7D6608'] as const
export const ALIAS_A = ['Nex', 'Kaiz', 'Drako', 'Vera', 'Lumo', 'Zeta', 'Maro', 'Tano', 'Riko', 'Yara', 'Séneca', 'Nox', 'Kiro', 'Bruma', 'Tempo', 'Ciro', 'Vega', 'Rima', 'Otto', 'Saga', 'Ñero', 'Fénix', 'Talo', 'Wari', 'Iker', 'Luma', 'Jano', 'Kobra', 'Mika', 'Duna', 'Pólvora', 'Gris', 'Trébol', 'Sombra', 'Milo', 'Cuervo', 'Alma', 'Zafiro', 'Ébano', 'Relámpago', 'Kuma', 'Índigo', 'Grillo', 'Bastión', 'Lince', 'Profeta', 'Vértigo', 'Cobalto', 'Ámbar', 'Nómada'] as const
export const ALIAS_B = ['', '', '', '', '', 'MC', 'One', 'Uno', 'Cero', 'Kid', 'Verso', 'GT', '13', '77', 'Norte', 'Sur', 'del Barrio', 'Libre', 'XL', 'Jr', '3000', 'Rmz', 'Real', 'Uve', 'K', 'Flow'] as const

export const FUENTES = { plaza: 'plazas', regional: 'torneos regionales', redes: 'redes sociales', evento: 'eventos independientes', contacto: 'contactos de la industria', circuito: 'circuitos nacionales' } as const
export type Fuente = keyof typeof FUENTES

type SemillaStreamer = Omit<Streamer, 'op' | 'racha' | 'crec'>
/** Audiencia en miles. */
export const STREAMERS_MUNDO: readonly SemillaStreamer[] = [
  { id: 's_force', nombre: 'Force', pais: 'España', aud: 420, contenido: 'reaccion', per: 'entusiasta', cred: 78, conoc: 86, gustos: ['Punchline', 'Ingenio'] },
  { id: 's_quesada', nombre: 'Rodrigo Quesada', pais: 'España', aud: 260, contenido: 'analisis', per: 'critico', cred: 80, conoc: 92, gustos: ['Métrico', 'Disonante'] },
  { id: 's_gavyria', nombre: 'Gavyria', pais: 'Venezuela', aud: 150, contenido: 'reaccion', per: 'entusiasta', cred: 66, conoc: 74, gustos: ['Showman', 'Punchline'] },
  { id: 's_yagami', nombre: 'Yagami', pais: 'México', aud: 190, contenido: 'humor', per: 'neutral', cred: 60, conoc: 66, gustos: ['Showman', 'Teatral'] },
  { id: 's_barra', nombre: 'La Barra Final', pais: 'Argentina', aud: 310, contenido: 'analisis', per: 'neutral', cred: 74, conoc: 84, gustos: ['Coherencia', 'Poético'] },
  { id: 's_doble', nombre: 'Doble Filo TV', pais: 'México', aud: 380, contenido: 'polemica', per: 'provocador', cred: 44, conoc: 58, gustos: ['Punchline', 'Showman'] },
  { id: 's_compas', nombre: 'Nati Compás', pais: 'Chile', aud: 170, contenido: 'analisis', per: 'critico', cred: 82, conoc: 88, gustos: ['Flow', 'Métrico'] },
  { id: 's_plaza', nombre: 'Plaza Abierta', pais: 'Perú', aud: 95, contenido: 'reaccion', per: 'entusiasta', cred: 70, conoc: 72, gustos: ['Ingenio', 'Poético'] },
  { id: 's_ruido', nombre: 'Puro Ruido', pais: 'Colombia', aud: 130, contenido: 'humor', per: 'provocador', cred: 48, conoc: 54, gustos: ['Teatral', 'Disonante'] },
]
