# El mundo

`src/mundo/` simula la industria que rodea a la partida: gente, organizaciones, competencias, marcas, canales y tu
compañía. Existe aunque el jugador no haga nada. Las FMS, Red Bull y el resto de reglas de siempre siguen en
`src/juego/`, y sus resultados también cuentan para el mundo (ranking, legado, rivalidades, noticias).

## Cómo se conecta

- `src/juego/nucleo/ganchos.js` tiene funciones vacías que el motor llama cuando pasa algo (un día, una batalla, un
  cambio de año). `conexion.ts` las rellena con `activarMundo()`. Sin activarlo, el juego se comporta como el original:
  por eso `contra-original.test.ts` sigue pasando.
- El mundo no importa pantallas. Las pantallas leen con `useMundo(c => …)` y actúan con `hacer(c => …)` (`src/vue/mundo.ts`).
- Toda acción del jugador devuelve `{ ok, txt }`: si salió y qué contarle.
- El azar del mundo es suyo (`m.azar`): la misma semilla da siempre la misma historia.

## Una sola marca

La FMS es una marca con una liga por país, más World Series e Internacional. La compañía (marketing, equipo, alianzas) y las
ligas son lo mismo, así que cada mecánica existe una sola vez:

- **Lo que hace la compañía mueve cada liga.** `fms.ts` (`empujes`) calcula cuánto sube o baja la taquilla, las visitas, lo que
  pagan las marcas, el coste de cada fecha y el hype de salida, siempre con sus motivos. El motor lo pregunta por los ganchos.
- **Patrocinadores:** solo los de cada país, en los huecos de siempre. `patrocinios.ts` busca marcas, se las quita a otras
  organizaciones y dice cuál conviene poner y dónde. No hay patrocinios de compañía.
- **Un solo libro:** `cuadrar` (`finanzas.ts`) apunta lo que las ligas ya han cobrado y pagado, sin mover la caja otra vez.
  `cuentasDe` da las cuentas de una liga.
- **Lo demás va y vuelve:** la sede elegida y el hype deciden el público, los streamers tienen una sola opinión y los objetivos
  cumplidos dan reputación y algo de dinero. Son opcionales: no caducan, se pueden cambiar y no castigan.
- **Las demás organizaciones** (Red Bull, God Level…) compiten por público, marcas y talento. `tablaMarcas` dice en qué puesto está la FMS.

`puente.ts` es lo que el mundo puede preguntar o pedir a las ligas (`c.fms`); `conexion.ts`, lo que el motor avisa y pregunta.
Ningún otro archivo del mundo toca el motor.

## Qué hace cada archivo

| Tema | Archivos |
| --- | --- |
| Reloj | `motor` (día, semana, mes y año del mundo), `compania` (los de tu empresa), `crear` (primer día) |
| Gente | `carreras`, `progreso` (lo que cambia el nivel al competir), `relevo` (debuts, retiros y segundas carreras), `musica`, `registro` (rivalidades, fama), `rankings` |
| Competencias | `competencias` (calendario y edición), `invitaciones`, `permisos` (las grandes te piden a tu gente), `salidas` (tus talentos van solos a unders), `formatos`, `batalla`, `cierre` (prestigio), `cuentas`, `publico` |
| Industria | `organizaciones`, `patrocinios` (marcas), `medios` (streamers) |
| Tu compañía | `fms` (empujes, cuentas y puesto de la marca), `contratos`, `desarrollo` (formación y ojeo), `personal`, `consejo` (propuestas y delegación), `marketing`, `alianzas`, `ligas` (tus FMS), `cruces`, `objetivos`, `finanzas` |
| Ajustes y datos | `parametros`, `datos/semillas`, `datos/ciudades`, `datos/textos` |

## Fórmulas que más se tocan

Todas están en `parametros.ts`.

- **Ranking actual** (0 a 100): resultados según el rival 50 %, títulos y rondas recientes 30 %, forma 10 %, regularidad 10 %.
- **Legado**: no baja por perder nivel. Suma títulos según la categoría y momentos históricos.
- **Nivel de cada freestyler**: cambia en cada batalla (según lo inesperado del resultado), con cada título y al cerrar el año
  (edad, techo, motivación). Cada cambio va a tres atributos. `Carrera.ref` guarda los del cierre anterior para enseñar la diferencia.
- **Interés de un cruce** (`cruces.ts`): suma de siete partes cuyos máximos suman 100 (nombres, palmarés, igualdad, historia, nivel,
  lo que se juegan en la tabla, estilos y forma). Lo que se ve en pantalla es la cuenta exacta. Antes de cada jornada el motor pregunta
  por `mundo.cartel()`: la taquilla sube o baja según lo normal en esa liga, y cada batalla gana o pierde visitas según su interés.
- **Salidas** (`salidas.ts`): cada semana, quien representas y lleva 20 días sin batallar va a una under local de cuatro. Cada victoria
  de un representado suma algo de nivel (`desarrollo.victoria`), más si va en racha y casi nada por encima de su techo.
- **Permisos**: las competencias grandes de otras casas (niveles A, S y GOD) te piden a tu gente y pagan la cesión. A lo pequeño tus
  representados van solos; quien está fichado en tus ligas, solo con permiso fijo. Las under del motor lo consultan con `mundo.permiso()`. Red Bull queda fuera: se va por clasificación.
- **Prestigio de una competencia**: tiende cada año hacia una mezcla de nivel del cartel, credibilidad, popularidad,
  producción, alcance internacional e historia. La categoría sale de ahí: GOD desde 83, S 70, A 55, B 38 y C por debajo,
  con un margen para no cambiar cada año.
- **Tus competencias son las FMS**: las juega el motor de siempre y `ligas.ts` añade producción, promoción, merchandising y público. No hay otras competencias propias.
- **La cima**: `ELITE` en `parametros.ts` (World Series con 5 estrellas, Internacional con 4 ligas). Siempre son GOD (`P.fms.sueloElite`) y una liga nacional nunca llega a esa categoría.

Cada cálculo que ve el jugador devuelve también sus motivos (`razones`, `factores`, `causas`): si cambias una
fórmula, cambia el motivo con ella.

## Guardado

El mundo va en su propia clave, `fms_ceo_slot_N_mundo`, comprimida por secciones (`nucleo/guardado-mundo.js`).
Una partida anterior sin mundo lo crea al abrirse. Si el archivo está dañado, la partida se abre y el mundo empieza de nuevo.

## Pruebas

En `pruebas/mundo/`: reglas sueltas, acciones de la compañía, respuestas a propuestas, guardado y partidas de 5, 10 y 20
temporadas (`largo.test.ts`), que comprueban que la población, los niveles, las categorías y el dinero siguen en equilibrio.
Al tocar `parametros.ts`, esas son las que avisan.
