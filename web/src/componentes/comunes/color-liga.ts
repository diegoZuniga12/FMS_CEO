import { LEAGUE_THEME } from '../../juego/datos/constantes.js'

interface Tema { red: string; bright: string; dark: string }

/** FMS España no tiene tema propio: usa el rojo de la marca. */
const DE_LA_MARCA: Tema = { red: '#e2101f', bright: '#ff3344', dark: '#7a0a13' }

/** Color de una competición como variables de CSS, para teñir un cartel o una fila. Red Bull comparte el suyo. */
export function colorDe(clave: string): Record<string, string> {
  const temas = LEAGUE_THEME as Record<string, Tema>
  const t = temas[clave] ?? (/^(rb_|vote)/.test(clave) ? temas.redbull : clave.startsWith('fms_') ? DE_LA_MARCA : undefined)
  return t ? { '--liga': t.red, '--liga-claro': t.bright, '--liga-hondo': t.dark } : {}
}

const TINTA = { clara: '#ffffff', oscura: '#14110a' }
/** A partir de aquí el blanco ya no se lee bien encima. */
const DEMASIADO_CLARO = 0.3

/** Color de letra que se lee sobre un fondo «#rrggbb». */
export function tintaSobre(fondo: string): string {
  const [r = 0, g = 0, b = 0] = (/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(fondo)?.slice(1) ?? []).map((canal) => (parseInt(canal, 16) / 255) ** 2.2)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > DEMASIADO_CLARO ? TINTA.oscura : TINTA.clara
}
