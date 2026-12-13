import type { Estrategia, Formato, Identidad, Marca, TipoOrg } from '../tipos'

/**
 * Plantillas con las que nace el mundo. Las que se inspiran en competencias reales son un punto de partida
 * configurable, no una descripción de cómo funcionan hoy: desde el primer día cada una evoluciona por su cuenta.
 */
export interface SemillaOrg { id: string; nombre: string; siglas: string; color: string; pais: string; tipo: TipoOrg; estr: Estrategia; caja: number; prest: number; pop: number; fiab: number; fuerte: string; debil: string; fundada: number }
export interface SemillaComp {
  id: string; nombre: string; siglas: string; color: string; org: string; pais: string | null; paises?: string[]; ciudad: string
  ident: Identidad; formato: Formato; plazas: number; prest: number; pop: number; cred: number; prod: number; bolsa: number; mes: number; fechas?: number; fundada: number; enlace?: string; edadMax?: number
}

const o = (id: string, nombre: string, siglas: string, color: string, pais: string, tipo: TipoOrg, estr: Estrategia, caja: number, prest: number, pop: number, fiab: number, fundada: number, fuerte: string, debil: string): SemillaOrg =>
  ({ id, nombre, siglas, color, pais, tipo, estr, caja, prest, pop, fiab, fundada, fuerte, debil })

export const ORGS: readonly SemillaOrg[] = [
  o('o_rb', 'Red Bull Batalla', 'RB', '#1B2A6B', 'España', 'promotora', 'prestigio', 2600000, 93, 92, 88, 2005, 'Marca mundial y mucho dinero', 'Depende de una sola marca'),
  o('o_god', 'God Level', 'GOD', '#B8932A', 'Chile', 'promotora', 'espectaculo', 780000, 82, 80, 62, 2017, 'Grandes noches por equipos', 'Calendario irregular'),
  o('o_sup', 'Supremacía MC', 'SUP', '#7B241C', 'Perú', 'promotora', 'prestigio', 420000, 74, 70, 70, 2014, 'Cartel internacional', 'Poca presencia fuera de los Andes'),
  o('o_gold', 'Gold Battle', 'GB', '#54461A', 'España', 'promotora', 'prestigio', 260000, 66, 62, 76, 2012, 'Credibilidad entre freestylers', 'Producción modesta'),
  o('o_bdm', 'Batalla de Maestros', 'BDM', '#B03A2E', 'Chile', 'liga', 'raices', 240000, 68, 60, 72, 2009, 'Red de nacionales en muchos países', 'Cuentas justas'),
  o('o_dem', 'DEM Battles', 'DEM', '#7D3C98', 'Chile', 'colectivo', 'raices', 110000, 60, 58, 74, 2013, 'Autenticidad de la calle', 'Sin músculo económico'),
  o('o_fed', 'Copa Federación', 'CF', '#B8860B', 'Argentina', 'liga', 'cantera', 170000, 52, 46, 66, 2019, 'Descubre talento nacional', 'Poca repercusión'),
  o('o_mfu', 'Monster Fu', 'MFU', '#6AB04C', 'España', 'promotora', 'espectaculo', 210000, 58, 72, 70, 2021, 'Millones de visitas', 'Poco peso competitivo'),
  o('o_cuna', 'Cuna de Oro', 'CDO', '#C9A227', 'Argentina', 'colectivo', 'cantera', 95000, 55, 52, 70, 2018, 'Semillero argentino', 'Solo trabaja en un país'),
  o('o_gr', 'General Rap', 'GR', '#2E86DE', 'España', 'colectivo', 'cantera', 85000, 50, 48, 68, 2016, 'Cantera española', 'Presupuesto muy corto'),
  o('o_chess', 'Chess Battle', 'CHS', '#16A085', 'México', 'colectivo', 'raices', 100000, 54, 53, 66, 2017, 'Nivel técnico altísimo', 'No sabe venderse'),
  o('o_lat', 'Circuito Latitud', 'LAT', '#E67E22', 'México', 'liga', 'expansion', 380000, 46, 44, 60, 2024, 'Dinero y ambición', 'Todavía sin historia'),
  o('o_and', 'Escena Andina', 'AND', '#C0392B', 'Colombia', 'liga', 'expansion', 190000, 40, 38, 62, 2023, 'Conoce Colombia, Ecuador y Venezuela', 'Organización verde'),
  o('o_volt', 'Voltaje Live', 'VLT', '#8E44AD', 'España', 'promotora', 'espectaculo', 620000, 48, 56, 58, 2022, 'Producción de concierto', 'Mal vista por los puristas'),
  o('o_car', 'Unión Caribe', 'UCA', '#00A8A2', 'República Dominicana', 'colectivo', 'raices', 70000, 34, 36, 64, 2021, 'Une islas sin escena propia', 'Viajes caros'),
  o('a_nac', 'Nación Rima', 'NR', '#4A6785', 'México', 'agencia', 'rentabilidad', 340000, 50, 40, 64, 2019, 'Contactos con marcas', 'Aprieta con las comisiones'),
  o('a_pyb', 'Punto y Barra', 'PYB', '#D35400', 'España', 'agencia', 'cantera', 260000, 52, 38, 78, 2018, 'Cuida las carreras', 'Crece despacio'),
  o('a_delta', 'Delta Talento', 'DLT', '#2980B9', 'Argentina', 'agencia', 'expansion', 300000, 47, 42, 56, 2020, 'Agresiva fichando', 'Promete más de lo que cumple'),
]

const c = (id: string, nombre: string, siglas: string, color: string, org: string, pais: string | null, ciudad: string, ident: Identidad, formato: Formato, plazas: number,
  [prest, pop, cred, prod]: [number, number, number, number], bolsa: number, mes: number, fundada: number, extra: Partial<SemillaComp> = {}): SemillaComp =>
  ({ id, nombre, siglas, color, org, pais, ciudad, ident, formato, plazas, prest, pop, cred, prod, bolsa, mes, fundada, ...extra })

const AZUL = '#1B2A6B'
/** Las que tienen `enlace` las juega el motor del juego cuando puede; si esa temporada no tocan, las simula el mundo. */
export const COMPS: readonly SemillaComp[] = [
  c('c_rbi', 'Red Bull Internacional', 'RBI', AZUL, 'o_rb', null, 'Madrid', 'prestigiosa', 'eliminacion', 16, [95, 94, 90, 95], 60000, 11, 2005, { enlace: 'rb_int' }),
  c('c_rb_esp', 'Red Bull España', 'RBE', AZUL, 'o_rb', 'España', 'Barcelona', 'tradicional', 'eliminacion', 16, [76, 80, 84, 86], 12000, 5, 2005, { enlace: 'rb_esp' }),
  c('c_rb_arg', 'Red Bull Argentina', 'RBA', AZUL, 'o_rb', 'Argentina', 'Buenos Aires', 'tradicional', 'eliminacion', 16, [77, 82, 84, 86], 12000, 6, 2005, { enlace: 'rb_arg' }),
  c('c_rb_mex', 'Red Bull México', 'RBM', AZUL, 'o_rb', 'México', 'Ciudad de México', 'tradicional', 'eliminacion', 16, [78, 84, 84, 86], 12000, 7, 2005, { enlace: 'rb_mex' }),
  c('c_rb_chi', 'Red Bull Chile', 'RBC', AZUL, 'o_rb', 'Chile', 'Santiago', 'tradicional', 'eliminacion', 16, [75, 78, 84, 85], 12000, 6, 2005, { enlace: 'rb_chi' }),
  c('c_rb_per', 'Red Bull Perú', 'RBP', AZUL, 'o_rb', 'Perú', 'Lima', 'tradicional', 'eliminacion', 16, [72, 74, 82, 84], 10000, 8, 2005, { enlace: 'rb_per' }),
  c('c_rb_col', 'Red Bull Colombia', 'RBK', AZUL, 'o_rb', 'Colombia', 'Bogotá', 'tradicional', 'eliminacion', 16, [71, 73, 82, 84], 10000, 8, 2005, { enlace: 'rb_col' }),
  c('c_rb_usa', 'Red Bull EEUU', 'RBU', AZUL, 'o_rb', 'EEUU', 'Los Ángeles', 'tradicional', 'eliminacion', 16, [60, 62, 76, 84], 10000, 4, 2007, { enlace: 'rb_usa' }),
  c('c_rb_sud', 'Red Bull Sudamérica', 'RBS', AZUL, 'o_rb', null, 'Montevideo', 'tradicional', 'eliminacion', 16, [58, 56, 76, 82], 8000, 4, 2016, { enlace: 'rb_sud', paises: ['Venezuela', 'Bolivia', 'Ecuador', 'Uruguay', 'Paraguay'] }),
  c('c_rb_cen', 'Red Bull Centroamérica', 'RCA', AZUL, 'o_rb', null, 'San José', 'tradicional', 'eliminacion', 16, [56, 54, 76, 82], 8000, 3, 2016, { enlace: 'rb_cen', paises: ['Costa Rica', 'Guatemala', 'Panamá', 'Puerto Rico', 'República Dominicana', 'Cuba'] }),
  c('c_rb_plz', 'Torneo de Plazas', 'PLZ', AZUL, 'o_rb', null, 'Ciudad de México', 'underground', 'eliminacion', 16, [54, 52, 82, 70], 5000, 3, 2018, { enlace: 'rb_plz' }),
  c('c_god', 'God Level Fest', 'GLF', '#B8932A', 'o_god', null, 'Santiago', 'equipos', 'equipos', 24, [84, 84, 78, 88], 90000, 9, 2017),
  c('c_god1', 'God Level Individual', 'GLI', '#D4AF37', 'o_god', null, 'Buenos Aires', 'prestigiosa', 'eliminacion', 16, [74, 72, 74, 82], 35000, 4, 2019),
  c('c_sup', 'Supremacía MC', 'SUP', '#7B241C', 'o_sup', null, 'Lima', 'prestigiosa', 'eliminacion', 16, [76, 72, 78, 76], 32000, 10, 2014),
  c('c_gold', 'Gold Battle', 'GB', '#54461A', 'o_gold', 'España', 'Alicante', 'tecnica', 'eliminacion', 16, [66, 60, 82, 62], 12000, 10, 2012, { enlace: 'u_gold' }),
  c('c_goldw', 'Gold Battle World', 'GBW', '#54461A', 'o_gold', null, 'Alicante', 'prestigiosa', 'eliminacion', 16, [68, 64, 80, 68], 22000, 12, 2016),
  c('c_bdm', 'BDM Internacional', 'BDM', '#B03A2E', 'o_bdm', null, 'Santiago', 'tradicional', 'eliminacion', 16, [70, 60, 84, 58], 14000, 12, 2009, { enlace: 'u_bdm' }),
  c('c_bdm_es', 'BDM España', 'BDE', '#B03A2E', 'o_bdm', 'España', 'Valencia', 'tradicional', 'eliminacion', 16, [48, 40, 76, 44], 3000, 4, 2012, { enlace: 'u_bdm_es' }),
  c('c_bdm_ar', 'BDM Argentina', 'BDA', '#B03A2E', 'o_bdm', 'Argentina', 'Córdoba', 'tradicional', 'eliminacion', 16, [49, 42, 76, 44], 3000, 5, 2012, { enlace: 'u_bdm_ar' }),
  c('c_bdm_mx', 'BDM México', 'BDX', '#B03A2E', 'o_bdm', 'México', 'Puebla', 'tradicional', 'eliminacion', 16, [49, 43, 76, 44], 3000, 6, 2012, { enlace: 'u_bdm_mx' }),
  c('c_bdm_cl', 'BDM Chile', 'BDC', '#B03A2E', 'o_bdm', 'Chile', 'Valparaíso', 'tradicional', 'eliminacion', 16, [54, 46, 80, 46], 3500, 7, 2009, { enlace: 'u_bdm_cl' }),
  c('c_dem', 'DEM Battles', 'DEM', '#7D3C98', 'o_dem', 'Chile', 'Santiago', 'underground', 'eliminacion', 16, [61, 57, 88, 42], 3000, 8, 2013, { enlace: 'u_dem' }),
  c('c_demx', 'DEM Cara a Cara', 'DCC', '#A569BD', 'o_dem', 'Chile', 'Concepción', 'underground', 'cartelera', 12, [50, 48, 84, 38], 2000, 11, 2019),
  c('c_cf_ar', 'Copa Federación Argentina', 'CFA', '#B8860B', 'o_fed', 'Argentina', 'Rosario', 'juvenil', 'eliminacion', 16, [46, 38, 64, 44], 2500, 5, 2019, { enlace: 'u_cf_ar' }),
  c('c_cf_es', 'Copa Federación España', 'CFE', '#B8860B', 'o_fed', 'España', 'Sevilla', 'juvenil', 'eliminacion', 16, [44, 36, 64, 44], 2500, 6, 2020, { enlace: 'u_cf_es' }),
  c('c_mfu', 'Monster Fu', 'MFU', '#6AB04C', 'o_mfu', 'España', 'Madrid', 'espectaculo', 'cartelera', 10, [55, 74, 60, 70], 6000, 3, 2021, { enlace: 'u_mfu' }),
  c('c_cuna', 'Cuna de Oro', 'CDO', '#C9A227', 'o_cuna', 'Argentina', 'Buenos Aires', 'juvenil', 'eliminacion', 16, [55, 50, 78, 46], 3500, 4, 2018, { enlace: 'u_cuna' }),
  c('c_gr', 'General Rap', 'GR', '#2E86DE', 'o_gr', 'España', 'Madrid', 'juvenil', 'eliminacion', 16, [50, 46, 74, 42], 3000, 5, 2016, { enlace: 'u_gr' }),
  c('c_chess', 'Chess Battle', 'CHS', '#16A085', 'o_chess', 'México', 'Guadalajara', 'tecnica', 'eliminacion', 16, [55, 48, 82, 42], 3500, 9, 2017, { enlace: 'u_chess' }),
  c('c_lat', 'Liga Latitud', 'LLA', '#E67E22', 'o_lat', 'México', 'Monterrey', 'profesional', 'liga', 8, [47, 45, 58, 62], 16000, 3, 2024, { fechas: 7 }),
  c('c_lati', 'Latitud Norte', 'LNO', '#F39C12', 'o_lat', 'EEUU', 'Miami', 'profesional', 'eliminacion', 8, [38, 36, 52, 60], 8000, 6, 2025),
  c('c_and', 'Liga Andina', 'LAN', '#C0392B', 'o_and', null, 'Medellín', 'profesional', 'liga', 8, [40, 38, 56, 48], 9000, 2, 2023, { fechas: 7, paises: ['Colombia', 'Ecuador', 'Venezuela', 'Perú', 'Bolivia'] }),
  c('c_volt', 'Voltaje Night', 'VLT', '#8E44AD', 'o_volt', null, 'Barcelona', 'espectaculo', 'cartelera', 10, [49, 62, 48, 84], 26000, 7, 2022),
  c('c_car', 'Copa Caribe', 'COC', '#00A8A2', 'o_car', null, 'Santo Domingo', 'underground', 'eliminacion', 16, [35, 33, 66, 34], 2500, 8, 2021, { paises: ['República Dominicana', 'Puerto Rico', 'Cuba', 'Panamá', 'Venezuela'] }),
]

/** Las FMS, que son tuyas: aparecen en el mundo cuando las activas. */
export const FMS_PREST: Record<string, [prest: number, pop: number]> = {
  fms_espana: [66, 72], fms_argentina: [67, 74], fms_mexico: [65, 73], fms_chile: [62, 66], fms_peru: [58, 60], fms_colombia: [57, 58], fms_caribe: [50, 50], fms_internacional: [94, 93], fms_ws: [97, 95],
}

/** Público de cada país al empezar: interés por el freestyle y poder de compra. */
export const MERCADOS: Record<string, [interes: number, compra: number]> = {
  España: [72, 78], Argentina: [84, 46], México: [82, 58], Chile: [76, 62], Perú: [66, 46], Colombia: [64, 48], Venezuela: [50, 24], Ecuador: [42, 38], Uruguay: [50, 60], Paraguay: [30, 36], Bolivia: [30, 30],
  'Puerto Rico': [42, 72], 'República Dominicana': [40, 42], Panamá: [34, 56], 'Costa Rica': [40, 56], Guatemala: [34, 34], Cuba: [42, 14], EEUU: [38, 92],
}

type SemillaMarca = Pick<Marca, 'busca' | 'ppto' | 'exigencia' | 'pais'>
const mk = (busca: Marca['busca'], ppto: number, exigencia: number, pais?: string): SemillaMarca => ({ busca, ppto, exigencia, pais })
/** Marcas que patrocinan (las mismas del juego), lo que buscan y el prestigio que piden. */
export const MARCAS: Record<string, SemillaMarca> = {
  'Monster Energy': mk('exposicion', 260000, 55), 'Coca-Cola': mk('exposicion', 420000, 78), Pepsi: mk('exposicion', 320000, 70), Adidas: mk('prestigio', 360000, 76), Nike: mk('prestigio', 400000, 82),
  Puma: mk('cantera', 200000, 52), 'New Era': mk('cantera', 90000, 30), Spotify: mk('internacional', 280000, 68), Twitch: mk('exposicion', 240000, 58), Kick: mk('exposicion', 200000, 40),
  Movistar: mk('prestigio', 260000, 66), Claro: mk('pais', 170000, 48, 'México'), Corona: mk('pais', 180000, 46, 'México'), Mahou: mk('pais', 150000, 44, 'España'), 'Logitech G': mk('cantera', 80000, 28),
  'Burger King': mk('exposicion', 160000, 42), Xiaomi: mk('internacional', 190000, 54), Takis: mk('pais', 90000, 26, 'México'), Doritos: mk('exposicion', 140000, 38), Revolut: mk('internacional', 150000, 50),
  Gatorade: mk('prestigio', 160000, 50), Wallapop: mk('pais', 90000, 30, 'España'), OCB: mk('cantera', 60000, 14), Glovo: mk('exposicion', 110000, 32),
  Amazon: mk('exposicion', 400000, 76), AliExpress: mk('exposicion', 150000, 36), Playz: mk('cantera', 200000, 45, 'España'), RQ: mk('cantera', 50000, 12), 'Red Bull': mk('prestigio', 420000, 84), Fanta: mk('cantera', 130000, 40),
  'JD Sports': mk('exposicion', 120000, 40), 'Foot Locker': mk('prestigio', 150000, 52), 'Apple Music': mk('prestigio', 300000, 74), Vodafone: mk('pais', 220000, 60, 'España'), "McDonald's": mk('exposicion', 340000, 72), KFC: mk('exposicion', 180000, 46),
  PlayStation: mk('prestigio', 340000, 74), Xbox: mk('internacional', 260000, 62), Razer: mk('cantera', 80000, 30), Samsung: mk('prestigio', 380000, 80), Jägermeister: mk('exposicion', 140000, 42), 'Uber Eats': mk('exposicion', 170000, 46),
  Booking: mk('internacional', 220000, 60), Ryanair: mk('internacional', 120000, 40), Iberia: mk('pais', 170000, 56, 'España'), Prime: mk('exposicion', 160000, 44), Shein: mk('exposicion', 130000, 34), Zara: mk('prestigio', 280000, 70),
}
