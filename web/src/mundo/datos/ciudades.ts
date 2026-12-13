/** Ciudades donde se pueden montar eventos. Población en millones; coste relativo a 1; `festival` es el mes con más competencia de ocio. */
export interface Ciudad { nombre: string; pais: string; pob: number; costo: number; escena: number; festival?: number; sedes: [nombre: string, aforo: number][] }

const C = (nombre: string, pais: string, pob: number, costo: number, escena: number, festival: number | undefined, ...sedes: [string, number][]): Ciudad => ({ nombre, pais, pob, costo, escena, festival, sedes })

export const CIUDADES: readonly Ciudad[] = [
  C('Madrid', 'España', 6.7, 1.35, 88, 4, ['Plaza de barrio', 400], ['Sala La Riviera', 2500], ['Palacio Vistalegre', 9000], ['Gran pabellón', 15000]),
  C('Barcelona', 'España', 5.6, 1.35, 84, 5, ['Plaza MACBA', 400], ['Sala Razzmatazz', 2000], ['Sant Jordi Club', 4600], ['Palau Sant Jordi', 16000]),
  C('Alicante', 'España', 0.9, 0.95, 70, 7, ['Plaza del puerto', 300], ['Sala de conciertos', 1500], ['Plaza de toros', 7000]),
  C('Sevilla', 'España', 1.5, 1, 66, 3, ['Parque', 300], ['Sala Custom', 1200], ['Cartuja Center', 3500], ['San Pablo', 8000]),
  C('Valencia', 'España', 1.6, 1.05, 68, 2, ['Jardín del Turia', 350], ['Sala Moon', 1300], ['La Fonteta', 8500]),
  C('Bilbao', 'España', 0.9, 1.1, 58, 6, ['Plaza de barrio', 250], ['Santana 27', 1500], ['Bilbao Arena', 9500]),
  C('Buenos Aires', 'Argentina', 15.4, 0.95, 95, 11, ['Parque Rivadavia', 600], ['Groove', 1800], ['Teatro Ópera', 2500], ['Luna Park', 8400], ['Movistar Arena BA', 15000]),
  C('Córdoba', 'Argentina', 1.6, 0.8, 72, 1, ['Parque Sarmiento', 350], ['Sala Studio', 1500], ['Plaza de la Música', 4500]),
  C('Rosario', 'Argentina', 1.4, 0.8, 68, 10, ['Parque España', 350], ['Teatro El Círculo', 1450], ['Metropolitano', 5000]),
  C('Mendoza', 'Argentina', 1.1, 0.78, 56, 2, ['Plaza Independencia', 250], ['Auditorio', 1200], ['Arena Maipú', 4800]),
  C('Ciudad de México', 'México', 21.8, 1.05, 96, 2, ['Plaza del Chopo', 600], ['Foro Indie Rocks', 1200], ['Pepsi Center', 7500], ['Palacio de los Deportes', 17000]),
  C('Guadalajara', 'México', 5.3, 0.92, 80, 10, ['Parque Rojo', 450], ['C3 Stage', 1500], ['Auditorio Telmex', 8500]),
  C('Monterrey', 'México', 5.3, 1, 82, 3, ['Barrio Antiguo', 400], ['Café Iguana', 1000], ['Escenario GNP', 5500], ['Arena Monterrey', 14000]),
  C('Puebla', 'México', 3.2, 0.82, 66, 4, ['Zócalo', 400], ['Sala Forum', 1300], ['Auditorio Metropolitano', 6000]),
  C('Tijuana', 'México', 2.2, 0.85, 70, 7, ['Parque Teniente Guerrero', 350], ['Black Box', 1200], ['Audiorama', 5000]),
  C('Ecatepec', 'México', 1.7, 0.7, 74, undefined, ['Plaza San Cristóbal', 500], ['Deportivo municipal', 2000]),
  C('Santiago', 'Chile', 6.9, 1.02, 92, 3, ['Parque Bustamante', 500], ['Blondie', 1500], ['Teatro Caupolicán', 4500], ['Movistar Arena', 14000]),
  C('Valparaíso', 'Chile', 1, 0.86, 74, 12, ['Plaza Aníbal Pinto', 350], ['Sala del Puerto', 1200], ['Quinta Vergara', 12000]),
  C('Concepción', 'Chile', 1, 0.8, 64, 2, ['Plaza Perú', 300], ['Casa de la Música', 1100], ['Gimnasio Municipal', 4000]),
  C('Lima', 'Perú', 11.2, 0.85, 84, 4, ['Parque Kennedy', 450], ['Centro Barranco', 1500], ['Parque de la Exposición', 4500], ['Arena 1', 13000]),
  C('Arequipa', 'Perú', 1.1, 0.7, 56, 8, ['Plaza San Francisco', 300], ['Teatro Municipal', 1100], ['Jardín de la Cerveza', 6000]),
  C('Trujillo', 'Perú', 1, 0.68, 52, 1, ['Plaza de Armas', 300], ['Gran Chimú', 3500]),
  C('Bogotá', 'Colombia', 11.3, 0.88, 82, 11, ['Parque de los Hippies', 450], ['Royal Center', 3500], ['Movistar Arena Bogotá', 13500]),
  C('Medellín', 'Colombia', 4, 0.85, 84, 8, ['Parque de los Deseos', 450], ['Teatro Carlos Vieco', 3000], ['La Macarena', 9500]),
  C('Cali', 'Colombia', 2.8, 0.78, 68, 12, ['Parque del Perro', 300], ['Teatro Los Cristales', 2500], ['Arena Cañaveralejo', 9000]),
  C('Caracas', 'Venezuela', 2.9, 0.75, 66, 2, ['Plaza Los Palos Grandes', 350], ['Teatro Chacao', 1000], ['Poliedro', 12000]),
  C('Quito', 'Ecuador', 2, 0.78, 54, 12, ['Parque La Carolina', 300], ['Casa de la Cultura', 2500], ['Coliseo Rumiñahui', 12000]),
  C('Montevideo', 'Uruguay', 1.8, 0.95, 60, 2, ['Plaza Seregni', 300], ['Sala del Museo', 1200], ['Antel Arena', 10000]),
  C('Asunción', 'Paraguay', 2.3, 0.72, 42, 6, ['Plaza de la Democracia', 250], ['Teatro Municipal', 800], ['SND Arena', 5500]),
  C('La Paz', 'Bolivia', 1.9, 0.66, 40, 7, ['Plaza del Estudiante', 250], ['Teatro al Aire Libre', 4500]),
  C('San Juan', 'Puerto Rico', 2.3, 1.25, 58, 6, ['La Placita', 300], ['La Respuesta', 900], ['Coliseo de Puerto Rico', 15000]),
  C('Santo Domingo', 'República Dominicana', 3.3, 0.85, 54, 8, ['Plaza España', 350], ['Sala de conciertos', 1500], ['Palacio de los Deportes RD', 9000]),
  C('Ciudad de Panamá', 'Panamá', 1.9, 0.95, 48, 11, ['Cinta Costera', 300], ['Teatro Balboa', 1400], ['Roberto Durán Arena', 9500]),
  C('San José', 'Costa Rica', 2.1, 0.95, 50, 3, ['Plaza de la Cultura', 300], ['Pepper Club', 1500], ['Palacio de los Deportes CR', 7000]),
  C('Ciudad de Guatemala', 'Guatemala', 3, 0.75, 46, 8, ['Paseo La Sexta', 300], ['Teatro Nacional', 2000], ['Domo Polideportivo', 7000]),
  C('La Habana', 'Cuba', 2.1, 0.6, 52, 12, ['El Malecón', 400], ['Fábrica de Arte', 1200]),
  C('Los Ángeles', 'EEUU', 12.8, 1.7, 62, 9, ['Parque MacArthur', 400], ['The Belasco', 1500], ['The Novo', 2400], ['Gran arena', 18000]),
  C('Miami', 'EEUU', 6.1, 1.6, 64, 3, ['Wynwood', 400], ['Oasis', 2500], ['Gran arena de Miami', 16000]),
]

export const PAISES_MUNDO: readonly string[] = [...new Set(CIUDADES.map((c) => c.pais))]
export const ciudad = (nombre: string): Ciudad => CIUDADES.find((c) => c.nombre === nombre) ?? CIUDADES[0]!
/** Una ciudad por nombre y país. Las pequeñas no están en la lista y se montan con lo que suele haber en ellas. */
export const ciudadEn = (nombre: string, pais: string): Ciudad => CIUDADES.find((c) => c.nombre === nombre && (c.pais === pais || !pais))
  ?? { nombre, pais, pob: 0.5, costo: 0.8, escena: 52, sedes: [['Plaza mayor', 300], ['Teatro municipal', 1200], ['Pabellón municipal', 4200]] }
export const ciudadesDe = (pais: string): Ciudad[] => CIUDADES.filter((c) => c.pais === pais)

/** Países sin ciudad propia en la lista: a qué mercado pertenecen. */
const VECINO: Record<string, string> = {
  'El Salvador': 'Guatemala', Honduras: 'Guatemala', Nicaragua: 'Costa Rica', Centroamérica: 'Costa Rica', Caribe: 'Puerto Rico', Sudamérica: 'Ecuador',
  Brasil: 'Uruguay', Canadá: 'EEUU', Italia: 'España', Francia: 'España', Portugal: 'España', 'Guinea Ecuatorial': 'España',
}
export const mercadoDe = (pais: string): string => (PAISES_MUNDO.includes(pais) ? pais : (VECINO[pais] ?? 'España'))
