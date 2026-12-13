/**
 * Solo en desarrollo: deja todo el juego a mano en la consola del navegador
 * (por ejemplo `cur()` o `state.company.money`). No entra en la versión compilada.
 */
const modulos = import.meta.glob<Record<string, unknown>>(
  ['./juego/**/*.js', './pantallas/**/*.js', './componentes/**/*.ts'],
  { eager: true },
)

for (const modulo of Object.values(modulos)) {
  for (const nombre of Object.keys(modulo)) {
    if (nombre in window) continue
    Object.defineProperty(window, nombre, { get: () => modulo[nombre], configurable: true })
  }
}
