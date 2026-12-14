# Rediseño de FMS CEO

Registro para retomar el trabajo. Última sesión: 13 de diciembre de 2026.
El encargo: mejorar cómo se vive el juego sin tocar reglas, datos ni guardado.

## 1. Diagnóstico de partida

1. **Arquitectura.** Vue 3 + TypeScript + Vite. La simulación (`src/juego`, `src/mundo`) está separada de las pantallas (`src/componentes`). Sana: no hizo falta tocarla.
2. **Componentes.** Pequeños y con datos tipados, pero cada pantalla inventaba sus cajas, títulos y tarjetas.
3. **Pantallas.** 11 secciones en una fila plana de pestañas, más portada, fichas y ventanas.
4. **Diseño anterior.** 194 colores sueltos, 52 tamaños de letra, 236 estilos en línea y 88 `!important`.
5. **Problemas visuales.** Todo flotaba sobre el mismo fondo; rojo para marca, acción, error y derrota a la vez; fotos de 22 a 44 px en un juego que va de personas.
6. **Problemas de uso.** Inicio sin jerarquía, pretemporada en seis cajas del mismo peso, fichar en una lista de texto, scroll en casi todo a 1331×600.
7. **Problemas técnicos.** Dos formatos de dinero, colores repetidos, piezas duplicadas para el mismo enfrentamiento.
8. **Dirección artística.** «El acta y el cartel» (abajo).
9. **Plan.** Bases → Inicio y ligas → bloques en todo → pretemporada y participantes → portada → eventos y shows.

## 2. Dirección artística: el acta y el cartel

- **El acta** es lo que se gestiona: bloques, filas finas, cifras alineadas, letra Barlow.
- **El cartel** es lo que compite: fotos grandes, nombres en Bebas, color de la liga.
- **Firma visual:** las casillas del jurado (`Casillas.vue`) para cualquier recuento: plazas, jornadas, logros.
- **Rojo** = marca, acción y selección. **Perder** = terracota (`--mal`). **Oro** = títulos y máxima categoría.
- World Series e Internacional pesan más que las ligas; Red Bull y lo demás, menos.

## 3. Sistema de diseño

| Pieza | Dónde | Para qué |
|---|---|---|
| Colores, letra, radios, tiempos | `estilos/tokens.css` | No escribir colores a mano |
| `Panel` | `componentes/mundo/Panel.vue` | **Todo apartado va en uno**: superficie, franja de título, icono y botones a la derecha |
| Icono del apartado | `iconos/apartados.ts` | Sale solo del título: verde dinero, oro competir, azul gente, morado medios |
| `Casillas` | `componentes/comunes/` | Recuentos |
| `CaraACara`, `Cartel`, `Enfrentamiento` | `comunes/`, `cruces/` | Batallas y próximos eventos |
| Tarjeta de persona (`.cand`) | `estilos/plantilla.css` | Fichajes, Freestylers y Red Bull |
| Tarjeta de staff (`.spk-card`) | `estilos/plantilla.css` | Host, DJ y jurado |
| `Muro` | `componentes/menu/Muro.vue` | Fondo de la portada |
| `dineroCorto` | `vue/dinero.ts` | Único formato corto de dinero |
| `tarjetasPorPagina`, `filas`, `pcFit` | `freestylers/medidas.ts`, `vue/mundo.ts`, `pantallas/pc.js` | Que quepa sin scroll |

Con menos de 700 px de alto las tarjetas de persona se tumban (foto al lado). Las medidas están en `medidas.ts` **y** en `plantilla.css`: se cambian juntas.

### El directo

- Estilos en `estilos/espectaculo.css`. El diseño de PC va desde 900×500; por debajo manda lo de celular (`movil.css`, `palmares.css`).
- Las fotos originales son de 160×160: ampliadas llevan la clase `trama` (puntos de cartel impreso). No ampliar sin ella.
- La letra sobre el color de una liga es `--sobre-red`, que se calcula en `tintaSobre`: oscura en las ligas claras.
- Tiempos, saltar, X2 y seguir por donde iba al refrescar son los de antes.

### Torneos

- Estilos en `estilos/torneos.css`. El cuadro (`CuadroConPodio`) ocupa el alto que le dejan: cada pantalla dice cuánto gasta en `--ko-resto`. Las rejillas de dieciséis hacen lo mismo con `--plazas-resto`.
- Red Bull es azul (`--rb-azul`) con el rojo solo para lo que toca ahora y para actuar.

## 4. Estado por pantalla

Notas de 1 a 10, puestas por quien lo hizo: sirven para ordenar el trabajo que queda.
UI · UX · AD (dirección artística) · J (jerarquía) · C (consistencia) · U (usabilidad) · T (técnica)

| Pantalla | UI | UX | AD | J | C | U | T | Problema que tenía | Mejora | Estado |
|---|---|---|---|---|---|---|---|---|---|---|
| Portada | 9 | 9 | 9 | 9 | 8 | 9 | 9 | Genérica: logo y cinco botones iguales | Muro de carteles vivo, Continuar con los datos de la partida | Hecha |
| Nueva partida y modo | 7 | 8 | 7 | 7 | 8 | 8 | 8 | Cajas sobre fondo vacío | Mismo muro detrás, slots grandes | Mejorable: tarjetas de modo |
| Navegación | 8 | 9 | 8 | 8 | 9 | 9 | 9 | 11 pestañas planas | Carril agrupado con la próxima fecha | Hecha |
| Inicio | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Sin jerarquía | Cartel del próximo evento, ligas, agenda, noticias | Hecha |
| Pretemporada | 8 | 9 | 8 | 9 | 9 | 9 | 9 | Seis cajas sin orden | Ligas, calendario y reglas; la barra dice qué toca | Hecha |
| Fichajes | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Lista de texto | Plantilla que se llena y candidatos con foto | Hecha |
| Host, DJ, jurado | 8 | 8 | 8 | 8 | 9 | 8 | 9 | Fotos pequeñas, texto apretado | Elegidos arriba, lista con foto | Hecha |
| Liga en marcha | 9 | 9 | 9 | 8 | 9 | 9 | 9 | Fotos de 22 px | Clasificación y enfrentamientos | Hecha |
| Elegir cruces | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Un bloque aparte debajo de la tabla | Dentro de Jornadas: se tocan dos caras y se ve el interés de cada cruce; en las World Series, también país y extraplayers | Hecha |
| Exhibición | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Un bloque más en la página | Un botón que abre su ventana, con buscador y tarjetas con foto | Hecha |
| Internacional | 9 | 8 | 9 | 9 | 9 | 8 | 9 | Vacía casi todo el año | Cartel y clasificados si acabara hoy | Hecha |
| Empresa (8 pestañas) | 8 | 8 | 7 | 8 | 9 | 8 | 9 | Mucha información sin divisiones | Un bloque por apartado | Hecha |
| Mundo (6 pestañas) | 8 | 8 | 7 | 8 | 9 | 8 | 9 | Igual | Igual | Hecha |
| Freestylers | 8 | 8 | 8 | 7 | 9 | 8 | 9 | Tarjetas con foto mínima | Tarjeta de persona | Hecha |
| Ficha | 8 | 8 | 7 | 8 | 9 | 8 | 9 | El estilo, encajado entre barras | Cada cosa en su bloque | Mejorable: foto grande |
| Calendario | 7 | 8 | 6 | 7 | 8 | 8 | 8 | Apartados pegados | Bloques a la derecha | Mejorable |
| Red Bull | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Diez cajas iguales sin caras | Cartel azul del Internacional y un póster por clasificatorio | Hecha |
| Cuadros de torneo | 9 | 9 | 9 | 8 | 9 | 9 | 9 | Casi tres pantallas de alto | Dos mitades que se juntan en el campeón; también en el Internacional y el Historial | Hecha |
| Votación de comodines | 9 | 9 | 9 | 9 | 9 | 9 | 9 | Los últimos candidatos quedaban cortados | Fotos grandes y el recuento en la misma rejilla | Hecha |
| Palmarés | 7 | 8 | 6 | 6 | 8 | 8 | 8 | Scroll largo | Páginas | Mejorable |
| MVPs | 8 | 8 | 7 | 7 | 9 | 8 | 9 | Scroll largo | Bloque con páginas | Hecha |
| Historial | 8 | 8 | 7 | 8 | 9 | 9 | 9 | Temporada de casi tres pantallas | Una pestaña por liga | Hecha |
| Jornada en directo | 9 | 9 | 9 | 9 | 9 | 9 | 9 | A 600 px salía la versión de celular | Caras de todos, un cartel por batalla, foto contra foto con el acta en medio, MVP a toda altura | Hecha |
| Torneos en directo | 8 | 9 | 8 | 9 | 9 | 9 | 9 | Fotos de 24 px y pantalla vacía | Cuadro más ancho y franja con quién está en juego | Hecha |
| Campeones | 9 | 9 | 9 | 8 | 9 | 9 | 9 | Foto redonda y rayos genéricos | Media pantalla de foto y nombre gigante | Hecha |
| Line up, cruces y campeón en redes | 8 | 8 | 8 | 8 | 9 | 8 | 9 | Media ventana vacía | Las fotos llenan su lado | Hecha |
| Avance del calendario | 8 | 9 | 8 | 8 | 9 | 9 | 9 | Meses sueltos | El año entero, cuatro meses por fila | Hecha |
| Celular | — | — | — | — | — | — | — | — | — | **Sin revisar** (el usuario juega en PC) |

## 5. Pendiente, por orden

1. Ficha con foto grande; calendario con más peso para los días con evento.
2. Estilos en línea que quedan y tarjetas antiguas (`.pick-item`) en editor, base de datos, y sustitutos.
