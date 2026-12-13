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
