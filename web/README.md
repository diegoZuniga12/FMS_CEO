# FMS CEO en Vue 3

```
npm install          # solo la primera vez
npm run dev          # http://127.0.0.1:5173, se recarga sola al editar
npm run build        # genera web/dist
npm test             # compara la lógica con el juego original
npm run cobertura    # igual, y dice qué parte de la lógica se ha probado
npm run referencia   # vuelve a jugar los escenarios en el juego original
```

## Dónde está cada cosa

- `src/juego/`: las reglas (simulación, dinero, ligas, staff, textos). No conoce las pantallas ni toca la página.
- `src/componentes/`: todas las pantallas y ventanas, por tema: menú, base de datos, pretemporada y temporada en marcha (`inicio/`, `liga/`, `calendario/`, `cruces/`, `exhibicion/`, `internacional/`, `red-bull/`, `freestylers/`, `eliminatorias/`, `eventos/`, `shows/` (jornadas, torneos, celebraciones y avance del calendario), `palmares/`, `historial/`, `resumen/`, `ascenso/`, `staff/`, `patrocinio/`, `sedes/`, `redes/` (line up, enfrentamientos y campeón), `logros/`, `ajustes/` (con el modo editor) y `desarrollador/`).
- `src/mundo/`: la industria que rodea a la partida (organizaciones, competencias, carreras, marcas, canales y tu compañía). Explicado en `docs/MUNDO.md`. Sus pantallas están en `componentes/mundo/` y `componentes/empresa/`.
- `src/pantallas/`: lo que une las reglas con los componentes: pintar, avanzar días, abrir y guardar partidas. No genera HTML.
- `src/pantallas/nucleo/vistas.js`: decide qué pantalla toca.
- `src/vue/`: `juego.ts` (leer la partida desde un componente con `useJuego`) y `ventanas.ts` (abrir una ventana con `abrirVentana`) y `mundo.ts` (lo mismo para el mundo: `useMundo` y `hacer`).
- `src/juego/nucleo/puente.js`: cuando las reglas necesitan avisar de algo (un mensaje, repintar), llaman a `pantalla.…`.
- `src/pantallas/nucleo/sesion.js`: al refrescar, vuelve a la misma partida y pantalla.
- `src/iconos/`: cambia los emojis por iconos de Font Awesome (solo PC). Un emoji nuevo se añade en `mapa.ts`.
- `src/estilos/`: los estilos. El orden está en `index.css`.
- `public/img/`: caras, logos e imágenes. Sus rutas están en `src/juego/datos/`.

El modo desarrollador no tiene botón: con una partida abierta, escribe `openDev()` en la consola del navegador.

En desarrollo, todo el juego está a mano en la consola del navegador: `cur()`, `state.company.money`…

## Pruebas

`pruebas/escenarios.mjs` juega partidas completas con el azar fijo. `pruebas/referencia/original.json` guarda lo que
salió en el juego original (el `index.html` de la carpeta de arriba) y `npm test` exige el mismo resultado.

`pruebas/guardados/` tiene partidas guardadas con las versiones 1.0, 1.2 y 1.2.2: deben seguir abriendo.

Si cambias una regla **a propósito**, `contra-original.test.ts` fallará, porque el juego ya no es igual al original.
`npm run referencia` no lo arregla: siempre juega el original. Ese día toca guardar una referencia nueva con los módulos.
