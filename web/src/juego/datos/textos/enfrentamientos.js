/* =========================================================================
   ENFRENTAMIENTOS OFICIALES: el día después del límite de cruces, X reacciona
========================================================================= */
export var PV_ADJ={fms_espana:'liga española',fms_argentina:'liga argentina',fms_mexico:'liga mexicana',fms_chile:'liga chilena',fms_peru:'liga peruana',fms_colombia:'liga colombiana',fms_caribe:'liga del Caribe'};
export var TWP_BASE={
  both:['{a} vs {b}. Esta jornada la veo dos veces 🔥','{a} contra {b}: batallón asegurado','No me importa quién gane: {a} vs {b} es puro arte','Dos de mis favoritos frente a frente. {a} vs {b}, qué maravilla','{a} vs {b} es la batalla que llevaba tiempo esperando','Si {a} y {b} están inspirados, esto va a ser historia','Gane quien gane, con {a} vs {b} ganamos todos','Me pido primera fila para el {a} vs {b}'],
  hateBoth:['{a} vs {b}… esa batalla me la salto','Ni {a} ni {b}. Ese cruce no lo veo','{a} contra {b}: momento perfecto para ir por algo de comer','Con {a} vs {b} paso, la verdad','{a} vs {b} no me dice nada, siguiente','De toda la jornada, {a} vs {b} es la que menos me apetece'],
  vs:['Ojalá {a} se lleve el {a} vs {b}','Todo mi apoyo a {a} contra {b}','Tengo fe en {a} contra {b}, a ver si lo saca','{a} tiene que ganarle a {b} sí o sí','Que {a} haga su batalla y {b} no tiene nada que hacer','Voy con {a} contra {b}, sin dudarlo'],
  fav:['Ganas de ver a {a} contra {b}','Con {a} en el cruce, ya tengo batalla favorita de la jornada','{a} vs {b}: aquí estaré','Confío en que {a} brille contra {b}','{a} contra {b}, la batalla que más me llama','A {a} le veo ganando a {b}, pero va a costar','Por {a} me veo la jornada entera','Que llegue ya el {a} vs {b}'],
  rep:['¿{a} vs {b} OTRA VEZ? {k} temporadas seguidas viendo lo mismo','{a} contra {b} de nuevo… Ya me sé esta batalla de memoria','Otra edición más de {a} vs {b}. Un poco de variedad, por favor','{k} años seguidos con {a} vs {b}. Ya está bien','¿No hay otros cruces? {a} vs {b} por {k}ª temporada seguida','{a} vs {b} parte {k}. Ya cansa un poco'],
  rival:['{a} vs {b}. Aquí hay pique del bueno 🔥','Se viene {a} contra {b}, y ya sabemos cómo terminan estos dos','{a} vs {b}: esto va a ser personal','Cuando se cruzan {a} y {b} siempre pasa algo','Hay cuentas pendientes entre {a} y {b}','{a} contra {b}. El morbo está servido'],
  ex:['Buena exhibición la de {a} vs {b}','Tengo muchas ganas de la exhibición {a} vs {b}','{a} vs {b} de exhibición. Puede ser la mejor de la jornada','Exhibición {a} vs {b}: sin puntos en juego pero con mucho que demostrar','La exhibición {a} vs {b} tiene muy buena pinta'],
  gen:['{a} vs {b} puede dar mucho que hablar','Curioso el cruce {a} vs {b}','Para mí, {a} vs {b} es la batalla de la jornada','Ni idea de quién gana el {a} vs {b}','{a} vs {b} me parece la más igualada','Ojo al {a} vs {b}, que puede haber sorpresa','{a} contra {b}: estilos muy distintos, puede salir algo bueno'],
};
export var TWP_DIA={
  es:{ both:['Tío, {a} vs {b}. Me lo veo en bucle','{a} contra {b}, qué pasada de cruce','Esta jornada la organización se ha lucido: {a} vs {b}','Pedazo de cruce {a} vs {b}, me flipa'],
       hateBoth:['{a} vs {b}… paso, me voy a hacer la cena','Ese cruce no me mola nada, {a} vs {b}'],
       vs:['A muerte con {a} contra {b}','Venga {a}, que a {b} se le puede ganar'],
       fav:['Qué ganas de ver a {a} contra {b}, tío','{a} contra {b}, me apunto ya','Me mola mucho el {a} vs {b}','{a} va a por {b}, menuda jornada'],
       rep:['Cambiad los cruces, que {a} vs {b} ya lo hemos visto {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más gente o qué?'],
       rival:['Preparad las palomitas: {a} vs {b}','{a} vs {b}, se va a liar parda'],
       ex:['Qué buena pinta tiene la exhibición {a} vs {b}, me mola'],
       gen:['{a} vs {b}, a ver qué sale de ahí, tío','Me da que el {a} vs {b} va a estar muy reñido'] },
  ar:{ both:['{a} vs {b}, loco. La veo mil veces','Qué cruce, {a} contra {b}. Re manija','Se lucieron con este cruce: {a} vs {b}','{a} vs {b}, posta que es la final anticipada'],
       hateBoth:['{a} vs {b}… ni en pedo la miro','Ese cruce no me copa nada, {a} vs {b}'],
       vs:['Con {a} a muerte contra {b}, eh','Dale {a}, que a {b} le podés ganar'],
       fav:['Re manija del {a} vs {b}','{a} contra {b}, ya la agendé','Me copa mucho el {a} vs {b}','{a} va por {b}, qué fecha se viene'],
       rep:['Cambien los cruces, que {a} vs {b} ya lo vimos {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más pibes o qué?'],
       rival:['Preparen el mate: {a} vs {b}','{a} vs {b}, se va a pudrir todo'],
       ex:['Qué linda pinta tiene la exhibición {a} vs {b}'],
       gen:['{a} vs {b}, a ver qué onda','Me parece que el {a} vs {b} va a estar re parejo'] },
  mx:{ both:['{a} vs {b}, no manches. La veo mil veces','Qué cruce tan chido, {a} contra {b}','Se rifaron con este cruce: {a} vs {b}','{a} vs {b}, neta que es la batalla del año'],
       hateBoth:['{a} vs {b}… ni de chiste la veo','Ese cruce no me late nada, {a} vs {b}'],
       vs:['Con {a} hasta la muerte contra {b}, carnal','Échale ganas {a}, que a {b} sí se le gana'],
       fav:['Bien emocionado por el {a} vs {b}','{a} contra {b}, ya me la apunté','Me late mucho el {a} vs {b}','{a} va contra {b}, qué jornada se viene, raza'],
       rep:['Cambien los cruces, que {a} vs {b} ya lo vimos {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más gente o qué, wey?'],
       rival:['Prepárense las palomitas: {a} vs {b}','{a} vs {b}, se va a poner bien cañón'],
       ex:['Qué chida se ve la exhibición {a} vs {b}'],
       gen:['{a} vs {b}, a ver qué sale','Se me hace que el {a} vs {b} va a estar bien parejo'] },
  cl:{ both:['{a} vs {b}, weón. La veo mil veces','Qué cruce más bacán, {a} contra {b}','Se pasaron con este cruce: {a} vs {b}','{a} vs {b} po, la raja'],
       hateBoth:['{a} vs {b}… ni cagando la veo','Ese cruce no me tinca na, {a} vs {b}'],
       vs:['Con {a} a muerte contra {b} po','Vamos {a}, que a {b} se le puede ganar'],
       fav:['Terrible de emocionado por el {a} vs {b}','{a} contra {b}, ya me la anoté','Me tinca harto el {a} vs {b}','{a} contra {b}, qué fecha se viene, cachai'],
       rep:['Cambien los cruces po, {a} vs {b} ya lo vimos {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más gente o qué?'],
       rival:['Preparen la once: {a} vs {b}','{a} vs {b}, se va a armar la grande'],
       ex:['Bacán se ve la exhibición {a} vs {b}'],
       gen:['{a} vs {b}, a ver qué sale po','Me tinca que el {a} vs {b} va a estar parejo'] },
  pe:{ both:['{a} vs {b}, causa. La veo mil veces','Qué cruce más chévere, {a} contra {b}','Se pasaron con este cruce: {a} vs {b}','Asu, {a} vs {b}. Batallón'],
       hateBoth:['{a} vs {b}… esa ni la veo, causa','Ese cruce no me provoca nada, {a} vs {b}'],
       vs:['Con {a} a muerte contra {b} pe','Vamos {a}, que a {b} se le gana'],
       fav:['Full emocionado por el {a} vs {b}','{a} contra {b}, ya me la apunté','Me gusta harto el {a} vs {b}','{a} contra {b}, qué fecha se viene pe'],
       rep:['Cambien los cruces, causa, {a} vs {b} ya lo vimos {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más gente o qué?'],
       rival:['Alisten la canchita: {a} vs {b}','{a} vs {b}, se va a armar la gorda'],
       ex:['Chévere se ve la exhibición {a} vs {b}'],
       gen:['{a} vs {b}, a ver qué sale pe','Creo que el {a} vs {b} va a estar parejo'] },
  co:{ both:['{a} vs {b}, parce. La veo mil veces','Qué cruce tan chimba, {a} contra {b}','Se lucieron con este cruce: {a} vs {b}','Uff, {a} vs {b}. Batallón, parcero'],
       hateBoth:['{a} vs {b}… esa ni la veo, parce','Ese cruce no me llama nada, {a} vs {b}'],
       vs:['Con {a} hasta el final contra {b}, parce','Vamos {a}, que a {b} sí se le gana'],
       fav:['Muy emocionado por el {a} vs {b}','{a} contra {b}, ya la tengo apuntada','Me gusta mucho el {a} vs {b}, bacano','{a} contra {b}, qué jornada se viene, parce'],
       rep:['Cambien los cruces, parce, {a} vs {b} ya lo vimos {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más gente o qué?'],
       rival:['Alisten las crispetas: {a} vs {b}','{a} vs {b}, se va a prender eso'],
       ex:['Bacana se ve la exhibición {a} vs {b}'],
       gen:['{a} vs {b}, a ver qué sale','Me da que el {a} vs {b} va a estar parejo'] },
  car:{ both:['{a} vs {b}, pana. La veo mil veces','Qué cruce tan brutal, {a} contra {b}','Se lucieron con este cruce: {a} vs {b}','{a} vs {b}. Qué nota de batalla'],
        hateBoth:['{a} vs {b}… esa vaina no la veo','Ese cruce no me llama nada, {a} vs {b}'],
        vs:['Con {a} hasta el final contra {b}, pana','Dale {a}, que a {b} se le gana'],
        fav:['Demasiado emocionado por el {a} vs {b}','{a} contra {b}, ya la tengo anotada','Me gusta mucho el {a} vs {b}, chévere','{a} contra {b}, qué jornada se viene'],
        rep:['Cambien los cruces, pana, {a} vs {b} ya lo vimos {k} años seguidos','Otra vez {a} vs {b}… ¿no hay más gente o qué?'],
        rival:['Busquen las cotufas: {a} vs {b}','{a} vs {b}, se va a prender esa vaina'],
        ex:['Brutal se ve la exhibición {a} vs {b}'],
        gen:['{a} vs {b}, a ver qué sale','Me parece que el {a} vs {b} va a estar parejo'] },
  neu:{ both:['{a} vs {b}. La veré varias veces','Excelente cruce, {a} contra {b}'], hateBoth:['{a} vs {b}… esa batalla no la veré'], vs:['Todo el apoyo para {a} frente a {b}'],
        fav:['Muchas ganas del {a} vs {b}','{a} contra {b}, ya lo tengo anotado'], rep:['Deberían cambiar los cruces: {a} vs {b} ya van {k} años seguidos'], rival:['{a} vs {b}, se viene algo grande'], ex:['Interesante la exhibición {a} vs {b}'], gen:['{a} vs {b}, veremos qué sale'] },
};
export var TWP_COMP={
  es:['Nos vemos en la tarima, @{h}. Que gane el mejor','Preparado para el {a} vs {b}. Va a ser bonito','Respeto máximo a @{h}, pero esta jornada es mía','Llevo semanas preparando esta. Nos vemos, @{h}','Contra @{h} siempre hay que dar el 200%. Allí estaré'],
  ar:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo para el {a} vs {b}. Va a estar buenísimo','Respeto total a @{h}, pero esta fecha es mía','Vengo preparando esta hace semanas. Nos vemos, @{h}','Con @{h} siempre hay que dejar todo. Ahí voy a estar'],
  mx:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo para el {a} vs {b}. Va a estar chido','Todo el respeto para @{h}, pero esta jornada es mía','Llevo semanas preparando esta. Nos vemos, @{h}','Contra @{h} hay que dejarlo todo, carnal'],
  cl:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo pal {a} vs {b}. Va a estar bueno po','Respeto total a @{h}, pero esta fecha es mía','Contra @{h} hay que dejarlo todo, cachai'],
  pe:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo para el {a} vs {b}. Va a estar chévere','Respeto total a @{h}, pero esta fecha es mía','Contra @{h} hay que dejarlo todo, causa'],
  co:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo para el {a} vs {b}. Va a estar bacano','Respeto total a @{h}, pero esta fecha es mía','Contra @{h} hay que dejarlo todo, parce'],
  car:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo para el {a} vs {b}. Va a estar brutal','Respeto total a @{h}, pero esta fecha es mía','Contra @{h} hay que dejarlo todo, pana'],
  neu:['Nos vemos en la tarima, @{h}. Que gane el mejor','Listo para el {a} vs {b}','Respeto total a @{h}, pero esta jornada es mía'],
};
(function(){   // más variaciones para los cruces de jornada
  const B={ both:['Hoy no se sale de casa: {a} vs {b}','{a} vs {b}. Que alguien me sujete','Esto no es una batalla, es un regalo: {a} vs {b}','{a} vs {b} lo veo en directo y luego otra vez en YouTube'],
    hateBoth:['{a} vs {b}, la única que me salto de la jornada','Me apetecía cualquier cruce menos {a} vs {b}','{a} contra {b}… no es para mí'],
    vs:['{a} tiene que poner a {b} en su sitio','Si {a} está fino, {b} lo va a pasar mal','Hoy gana {a}, no hay más'],
    fav:['{a} vs {b}, esa no me la pierdo','Batalla clave para {a} contra {b}','{a} llega en su mejor momento para medirse a {b}','Mi apuesta de la jornada: {a} ante {b}'],
    rep:['Ya hemos visto {a} vs {b} hasta en sueños','{a} vs {b} otra vez… ¿no se cansan de hacer el mismo cruce?','Por {k}ª temporada seguida, {a} vs {b}. Sin comentarios'],
    rival:['{a} vs {b}: aquí nadie quiere perder','Se van a decir de todo, {a} vs {b}','{a} y {b} otra vez cara a cara. Va a arder'],
    ex:['La exhibición {a} vs {b} puede robarle protagonismo a la jornada','Gran acierto la exhibición {a} vs {b}'],
    gen:['El {a} vs {b} tiene pinta de réplica','{a} vs {b}: batalla trampa','Ojo que {b} le puede dar la sorpresa a {a}','{a} vs {b} me genera mucha curiosidad'] };
  for(const c in B) TWP_BASE[c]=TWP_BASE[c].concat(B[c]);
})();
(function(){   // exhibiciones y extraplayers
  const B={ exBoth:['Exhibición {a} vs {b}. Mis dos favoritos, aunque sea sin puntos, me vale','{a} y {b} de exhibición. Ojalá algún día en liga','Ni que fuera la final: {a} vs {b} de exhibición 🔥'],
    exFav:['Por fin veo a {a}, aunque sea en exhibición','{a} de exhibición contra {b}. Que lo fichen ya','Ver a {a} en exhibición me sabe a poco, lo quiero en liga','{a} en la exhibición. Esto es lo que vengo a ver'],
    exHate:['La exhibición {a} vs {b} me la salto','No entiendo por qué traen a {a} de exhibición','Exhibición con {a}… pasable'],
    ex:['La exhibición {a} vs {b} me parece de lo mejor de la jornada','Buena idea traer a {a} y {b} de exhibición','Exhibición {a} vs {b}: a ver si alguno se gana un sitio en la liga','Que la exhibición {a} vs {b} sirva para ver quién merece estar en FMS','Me interesa más la exhibición {a} vs {b} que media jornada'],
    epYes:['{x} de extraplayer se lo merece de sobra','Bien elegido {x} como extraplayer. Tiene nivel de {liga}','{x} en {liga} aunque sea de extraplayer. Merecidísimo','Qué gusto ver a {x} de extraplayer contra {a}'],
    epNo:['¿{x} de extraplayer? No se merece {liga}','{x} contra {a} en {liga}… no lo veo a ese nivel','Con todo el respeto, {x} no es extraplayer de {liga}'],
    epAlt:['Esperaba a {f} de extraplayer y no a {x}','¿{x}? Tendría que haber ido {f} de extraplayer','Para extraplayer, {f}. No {x}','Teniendo a {f} disponible eligen a {x} de extraplayer… en fin'] };
  for(const c in B) TWP_BASE[c]=(TWP_BASE[c]||[]).concat(B[c]);
  const D={ es:{exFav:['Tío, {a} de exhibición. Que lo metan ya en liga'], epAlt:['Dónde está {f}, tío. {x} de extraplayer no me mola']},
    ar:{exFav:['{a} de exhibición, loco. Métanlo en la liga ya'], epAlt:['¿Y {f}? {x} de extraplayer no me cierra']},
    mx:{exFav:['{a} de exhibición, no manches. Métanlo a la liga ya'], epAlt:['¿Y {f}, carnal? {x} de extraplayer no me late']},
    cl:{exFav:['{a} de exhibición po. Métanlo a la liga altiro'], epAlt:['¿Y {f}? {x} de extraplayer no me tinca']},
    pe:{exFav:['{a} de exhibición, causa. Métanlo a la liga ya'], epAlt:['¿Y {f}? {x} de extraplayer no me convence, causa']},
    co:{exFav:['{a} de exhibición, parce. Métanlo a la liga ya'], epAlt:['¿Y {f}, parce? {x} de extraplayer no me convence']},
    car:{exFav:['{a} de exhibición, pana. Métanlo en la liga ya'], epAlt:['¿Y {f}, pana? {x} de extraplayer no me convence']} };
  for(const d in D) for(const c in D[d]){ if(!TWP_DIA[d]) TWP_DIA[d]={}; TWP_DIA[d][c]=(TWP_DIA[d][c]||[]).concat(D[d][c]); }
})();
export var TWT={
  es:{ title:['{a} vs {b}: aquí se decide el título','Final adelantada en {liga}: {a} contra {b}','{a} vs {b}, el que gane se pone a tiro del título','Los de arriba cara a cara: {a} vs {b}','{a} contra {b}. Batalla por el campeonato','Esto huele a final: {a} vs {b}','Si {a} gana a {b}, tiene medio título en el bolsillo','{a} vs {b} vale una liga, no os lo perdáis'],
       titleLast:['{a} vs {b} en la última jornada. Esto es una final','Todo se decide en el {a} vs {b}','Última jornada y {a} contra {b} por el título. Ni guionizado','{a} vs {b}: el que gane, campeón. Así de simple'],
       decided:['{n} ya es campeón matemáticamente. Lo que queda de {liga} sobra','Se acabó la emoción: {n} ya tiene el título','Quedan jornadas y ya sabemos quién gana {liga}. Qué aburrimiento','¿Para qué ver lo que queda si {n} ya es campeón?','{liga} decidida antes de tiempo. Las últimas jornadas no tienen chicha','{n} se ha paseado. Ya no hay pelea por el título'] },
  la:{ title:['{a} vs {b}: acá se define el título','Final adelantada en {liga}: {a} contra {b}','{a} vs {b}, el que gane queda a tiro del título','Los de arriba cara a cara: {a} vs {b}','{a} contra {b}. Batalla por el campeonato','Esto tiene olor a final: {a} vs {b}','Si {a} le gana a {b}, tiene medio título en el bolsillo','{a} vs {b} vale una liga, no se la pierdan'],
       titleLast:['{a} vs {b} en la última fecha. Esto es una final','Todo se define en el {a} vs {b}','Última fecha y {a} contra {b} por el título. Ni guionado','{a} vs {b}: el que gane, campeón. Así de simple'],
       decided:['{n} ya es campeón matemáticamente. Lo que queda de {liga} sobra','Se acabó la emoción: {n} ya tiene el título','Quedan fechas y ya sabemos quién gana {liga}. Qué aburrido','¿Para qué ver lo que queda si {n} ya es campeón?','{liga} definida antes de tiempo. Las últimas fechas no tienen gracia','{n} se paseó. Ya no hay pelea por el título'] },
};
export var TWR_FOR={
  es:['Los {g} no valoran a {n}. Una vergüenza cómo le están puntuando','En {pais} no saben lo que tienen con {n}','{n} merece más respeto en {liga}. Los {g} no le valoran','Que vuelva {n} a casa, que allí no le valoran','Los jueces de {liga} no entienden a {n}. Los {g} se lo están perdiendo'],
  la:['Los {g} no valoran a {n}. Una vergüenza cómo lo están puntuando','En {pais} no saben lo que tienen con {n}','{n} merece más respeto en {liga}. Los {g} no lo valoran','Que vuelva {n} a casa, que allá no lo valoran','Los jueces de {liga} no entienden a {n}. Los {g} se lo están perdiendo'],
};
export var TWDS={
  es:{ rel:['{a} vs {b}: batalla por no descender','El que pierda el {a} vs {b} se complica muchísimo la permanencia','{a} contra {b}, aquí se juegan la categoría','Batalla de vida o muerte en la parte baja: {a} vs {b}','{a} vs {b} huele a descenso para el que pierda'],
       relFav:['Ojalá gane {f} a {o}, no le quiero ver descender','Vamos {f}, que tienes que salvarte. A por {o}','{f} no puede bajar. Por favor, que gane a {o}','Sufriendo por {f}. Contra {o} toca ganar sí o sí','Si {f} desciende me da algo. Fuerza contra {o}'],
       relAnti:['Que gane {f}. Prefiero que se salve antes que {o}','Hoy voy con {f}, sin dudarlo','Vamos {f}, que el que tiene que bajar es {o}','Apoyo total a {f} en esta. Ojalá se salve'] },
  la:{ rel:['{a} vs {b}: batalla por no descender','El que pierda el {a} vs {b} se complica muchísimo la permanencia','{a} contra {b}, acá se juegan la categoría','Batalla de vida o muerte en la parte baja: {a} vs {b}','{a} vs {b} tiene olor a descenso para el que pierda'],
       relFav:['Ojalá le gane {f} a {o}, no lo quiero ver descender','Vamos {f}, que te tenés que salvar. A ganarle a {o}','{f} no puede bajar. Por favor, que le gane a {o}','Sufriendo por {f}. Contra {o} hay que ganar sí o sí','Si {f} desciende me muero. Fuerza contra {o}'],
       relAnti:['Que gane {f}. Prefiero que se salve antes que {o}','Hoy voy con {f}, sin dudarlo','Vamos {f}, que el que tiene que bajar es {o}','Apoyo total a {f} en esta. Ojalá se salve'] },
};
export var TWI={
  es:{ luLocal:['{n} en una Inter en {sede}… finjamos que no sabemos quién va a ganar','Espero que el público no sea localista con {n}…','{n} jugando en casa. Ya me imagino las réplicas que le van a regalar','Inter en {sede} con {n}. A ver cuánto pesa el público esta vez','Ojalá los jueces no se dejen llevar por el público con {n}','{n} de local en la Inter. Preparad los pañuelos para los rivales'],
       champLocalHate:['Siendo local lo hace cualquiera…','{n} campeón en casa. Qué sorpresa, oye','Con el público a favor así cualquiera gana una Inter','Que gane {n} fuera de {sede} y hablamos','Inter en {sede}, campeón de {sede}. Nada más que añadir'],
       fan:['¡{n} CAMPEÓN DEL MUNDO! 🏆🔥','{n} es el mejor del mundo. Lo sabía','Lloro: {n} campeón de la Inter 🏆','Qué orgullo, {n}. Campeón internacional'], neu:['Enhorabuena a {n}, campeón de la FMS Internacional','Gran Inter de {n}. Merecido','{n} campeón del mundo. Chapó'], hateSoft:['No era mi favorito, pero enhorabuena a {n}','Me habría gustado otro campeón, pero bien jugado, {n}'] },
  la:{ luLocal:['{n} en una Inter en {sede}… hagamos de cuenta que no sabemos quién va a ganar','Ojalá el público no sea localista con {n}…','{n} jugando de local. Ya me imagino las réplicas que le van a regalar','Inter en {sede} con {n}. A ver cuánto pesa el público esta vez','Ojalá los jueces no se dejen llevar por el público con {n}','{n} de local en la Inter. Pobres rivales'],
       champLocalHate:['Siendo local lo hace cualquiera…','{n} campeón de local. Qué sorpresa, eh','Con el público a favor así cualquiera gana una Inter','Que gane {n} fuera de {sede} y hablamos','Inter en {sede}, campeón de {sede}. Nada más que agregar'],
       fan:['¡{n} CAMPEÓN DEL MUNDO! 🏆🔥','{n} es el mejor del mundo. Lo sabía','Lloro: {n} campeón de la Inter 🏆','Qué orgullo, {n}. Campeón internacional'], neu:['Felicitaciones a {n}, campeón de la FMS Internacional','Gran Inter de {n}. Merecido','{n} campeón del mundo. Respeto'], hateSoft:['No era mi favorito, pero felicitaciones a {n}','Me hubiera gustado otro campeón, pero bien jugado, {n}'] },
};
export var NAVAS_TW={
  _:['@{h} ya te las estás preparando eh','@{h} ¿cuántas amarillas te vas a tirar?','@{h} trae algo escrito que lo vas a necesitar','@{h} esta vez no te salvan las prepas',
     '@{h} ve calentando la libreta','@{h} ojito con mirar al cielo, que se nota cuando estás recordando','@{h} ¿te las mando yo o ya las tienes?','@{h} nos vemos en la jornada. Tú con prepas, yo con lo que salga'],
  'Gazir':['@{h} garzi garzi suéltame más prepas garzi'],
  'Force':['@{h} no tienes vergüenza alguna eh'],
};
