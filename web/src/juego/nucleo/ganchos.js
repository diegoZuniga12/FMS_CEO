/**
 * Enchufe entre el motor de siempre y el mundo (`src/mundo`).
 *
 * El motor avisa de lo que pasa y no sabe quién escucha: sin nada conectado (en sus pruebas) no hace nada.
 * El mundo tiene su propio azar: nunca decide quién gana una batalla de las FMS. Lo que sí hace es responder a
 * las preguntas de abajo (taquilla, visitas, marcas…), porque la compañía y las ligas son la misma FMS.
 */
export const mundo = {
  alCrear(){},
  alCargar(){},
  alPasarDia(){},          // (temporada, día que se acaba de jugar)
  alCambiarLigas(){},      // al activar o quitar una liga en pretemporada
  alCerrarTemporada(){},   // (temporada)
  alCambiarDeAnio(){},     // (temporada que termina): antes de crear la nueva
  alEmpezarTemporada(){},  // (temporada nueva, ya en pretemporada)
  alArrancar(){},          // se acaba la pretemporada: última ocasión de colocar patrocinadores

  alCobrar(){},            // (liga, {taquilla, patrocinio, produccion}) lo que deja y cuesta cada fecha

  // preguntas: cuánto mueve la compañía cada liga. Sin nadie conectado, ni suma ni resta.
  taquilla(){ return 1 },      // (liga)
  visitas(){ return 1 },       // (liga)
  patrocinio(){ return 1 },    // (liga): lo que pagan sus marcas
  produccion(){ return 1 },    // (liga): lo que cuesta cada jornada
  hypeInicial(){ return 0 },   // (liga): puntos de hype con los que arranca
  cartel(){ return {taquilla:1, visitas:[]} },   // (liga, cruces de la jornada que se va a jugar): cuánto tira cada uno
  permiso(){ return () => true },   // da una función (freestyler): ¿puede ir a competencias de otros? Tu gente necesita tu permiso
  streamer(){ return 0 },      // (streamer, liga): más o menos ganas de hablar bien
}

export function conectarMundo(funciones){ Object.assign(mundo, funciones) }
