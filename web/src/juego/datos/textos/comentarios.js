import { TWC, TWC_DIA } from './campeon.js'
import { TWI, TWP_BASE, TWP_DIA } from './enfrentamientos.js'
import { TWD } from './line-up.js'

export var TW_SNUB={
  comp:{
    es:['Terminé {pos}º en {prev} y me quedo fuera de {liga}. Me lo gané en la tarima y aun así no me renuevan. Que cada uno saque sus conclusiones','Ni una llamada. Top {pos} en {prev} y fuera. Vaya tela','Viendo el line up de {liga}… Top {pos} el año pasado y no estoy. Esto no va de rendimiento, está claro'],
    ar:['Terminé {pos}º en {prev} y me dejan afuera de {liga}. Me lo gané arriba del escenario, boludo. Una vergüenza','Top {pos} en {prev} y afuera. Ni un llamado, che. Saquen sus conclusiones','Mirando el line up de {liga}… Top {pos} y no estoy. Esto no es por rendimiento, eh'],
    mx:['Quedé {pos}º en {prev} y me dejan fuera de {liga}. Me lo gané en la tarima, no mamen','Top {pos} en {prev} y fuera, wey. Ni una llamada. Ahí se los dejo','Viendo el line up de {liga}… Top {pos} y no estoy. Esto no es por nivel, eh'],
    cl:['Quedé {pos}º en {prev} y me dejan fuera de {liga}. Me lo gané en la tarima po, una vergüenza','Top {pos} en {prev} y afuera, weón. Ni una llamada. Saquen sus conclusiones','Mirando el line up de {liga}… Top {pos} y no estoy. Esto no es por rendimiento po'],
    pe:['Quedé {pos}º en {prev} y me dejan fuera de {liga}. Me lo gané en la tarima, causa. Qué roche','Top {pos} en {prev} y fuera, ni una llamada. Saquen sus conclusiones, mano','Viendo el line up de {liga}… Top {pos} y no estoy. Esto no es por rendimiento'],
    co:['Quedé {pos}º en {prev} y me dejan por fuera de {liga}. Me lo gané en la tarima, parce. Qué falta de respeto','Top {pos} en {prev} y por fuera, ni una llamada. Saquen sus conclusiones','Mirando el line up de {liga}… Top {pos} y no estoy. Esto no es por nivel, mor'],
    car:['Quedé {pos}º en {prev} y me dejan fuera de {liga}. Me lo gané en la tarima, mano. Qué falta de respeto','Top {pos} en {prev} y fuera, ni una llamada. Ahí les dejo eso','Viendo el line up de {liga}… Top {pos} y no estoy. Esto no es por rendimiento, pana'],
    neu:['Quedé {pos}º en {prev} y me dejan fuera de {liga}. Me lo gané en la tarima. Saquen sus conclusiones','Top {pos} en {prev} y fuera. Ni una llamada','Viendo el line up de {liga}… Top {pos} y no estoy. Esto no va de rendimiento']},
  fan:{
    es:['¿{n} fuera de {liga} después de quedar {pos}º? Esto es un chiste','Quitar a {n} tras un top {pos} es de no tener ni idea. Vergüenza','Sin {n} no veo {liga}. Así de claro','{n} se ganó el puesto en la tarima. Que alguien lo explique'],
    ar:['¿{n} afuera de {liga} después de salir {pos}º? Es un chiste, loco','Sacar a {n} con un top {pos} es no tener idea, boludo','Sin {n} no miro {liga}. Así de simple, che','{n} se ganó el lugar arriba del escenario. Que alguien lo explique'],
    mx:['¿{n} fuera de {liga} después de quedar {pos}º? No mamen','Quitar a {n} con un top {pos}, qué poca madre','Sin {n} no veo {liga}, wey. Así de fácil','{n} se ganó el lugar en la tarima. Expliquen eso, carnal'],
    cl:['¿{n} fuera de {liga} después de quedar {pos}º? Es una talla, weón','Sacar a {n} con un top {pos} es no cachar nada po','Sin {n} no veo {liga}. Así de simple','{n} se ganó el puesto en la tarima po. Que alguien lo explique'],
    pe:['¿{n} fuera de {liga} después de quedar {pos}º? Qué roche, causa','Sacar a {n} con un top {pos} es no saber nada, mano','Sin {n} no veo {liga}. Así de simple','{n} se ganó el puesto en la tarima. Que alguien lo explique, pe'],
    co:['¿{n} por fuera de {liga} después de quedar {pos}º? Qué falta de respeto, parce','Sacar a {n} con un top {pos} es no saber nada, mor','Sin {n} no veo {liga}. Así de sencillo','{n} se ganó el puesto en tarima. Que alguien lo explique, parcero'],
    car:['¿{n} fuera de {liga} después de quedar {pos}º? Qué falta de respeto, mano','Sacar a {n} con un top {pos} no tiene sentido, pana','Sin {n} no veo {liga}. Así de simple','{n} se ganó el puesto en la tarima. Que alguien lo explique'],
    neu:['¿{n} fuera de {liga} después de quedar {pos}º? No tiene sentido','Quitar a {n} tras un top {pos} es no tener idea','Sin {n} no veo {liga}','{n} se ganó el puesto en la tarima. Que alguien lo explique']},
  hater:{
    es:['Gracias. Por fin habéis quitado a {n}','{n} no aportaba nada. Buena decisión','Que se queje lo que quiera, {liga} gana sin {n}','Lo mejor del line up es que no está {n}'],
    ar:['Gracias. Por fin sacaron a {n}, che','{n} no aportaba nada, boludo. Bien ahí','Que llore lo que quiera, {liga} está mejor sin {n}','Lo mejor del line up es que no está {n}, loco'],
    mx:['Gracias. Por fin quitaron a {n}','{n} no aportaba nada, wey. Bien ahí','Que chille lo que quiera, {liga} está mejor sin {n}','Lo mejor del line up es que no está {n}, neta'],
    cl:['Gracias. Por fin sacaron a {n} po','{n} no aportaba nada, weón. Bien ahí','Que llore lo que quiera, {liga} está mejor sin {n}','Lo mejor del line up es que no está {n} po'],
    pe:['Gracias. Por fin sacaron a {n}, causa','{n} no aportaba nada, mano. Bien ahí','Que llore lo que quiera, {liga} está mejor sin {n}','Lo mejor del line up es que no está {n}, pe'],
    co:['Gracias. Por fin sacaron a {n}, parce','{n} no aportaba nada. Bien ahí, mor','Que llore lo que quiera, {liga} está mejor sin {n}','Lo mejor del line up es que no está {n}, parcero'],
    car:['Gracias. Por fin sacaron a {n}, mano','{n} no aportaba nada, pana. Bien ahí','Que llore lo que quiera, {liga} está mejor sin {n}','Lo mejor del line up es que no está {n}'],
    neu:['Gracias. Por fin quitaron a {n}','{n} no aportaba nada. Buena decisión','{liga} está mejor sin {n}','Lo mejor del line up es que no está {n}']}
};
/* ---- más comentarios de los que "no les gusta" un competidor (line up, cruces y campeones) ---- */
(function(){
  const add=(obj, cat, list)=>{ if(!obj) return; if(!obj[cat]) obj[cat]=[]; list.forEach(t=>{ if(!obj[cat].includes(t)) obj[cat].push(t); }); };
  const LU={
    es:{hate:['¿Otra vez {n}? Paso','{n} en {liga}, qué pereza me da','Con {n} en el cartel ya sé cuándo cambiar de canal','Sinceramente, {n} sobra en {liga}','Me da igual lo que digáis, {n} no me aporta nada','{n} otra vez en {liga}... no lo entiendo'],
        hateF:['{n} en {liga}. Que se lo coman allí','Menos mal que {n} está en {liga} y no en la mía','Ya que {n} va a {liga}, que se quede mucho tiempo']},
    ar:{hate:['¿Otra vez {n}? Paso, che','{n} en {liga}, qué paja','Con {n} en el cartel ya sé cuándo cambiar de canal, boludo','Posta, {n} sobra en {liga}','Me chupa un huevo lo que digan, {n} no me aporta nada','{n} otra vez en {liga}... no lo banco'],
        hateF:['{n} en {liga}. Que se lo coman allá','Menos mal que {n} está en {liga} y no acá','Que {n} se quede en {liga} un buen rato, che']},
    mx:{hate:['¿Otra vez {n}? Paso, wey','{n} en {liga}, qué hueva','Con {n} en el cartel ya sé cuándo cambiarle','Neta, {n} sobra en {liga}','Me vale lo que digan, {n} no aporta nada','{n} otra vez en {liga}... no mames'],
        hateF:['{n} en {liga}. Que se lo coman allá','Qué bueno que {n} está en {liga} y no aquí','Que {n} se quede en {liga} un buen rato, carnal']},
    cl:{hate:['¿Otra vez {n}? Paso, weón','{n} en {liga}, qué lata','Con {n} en el cartel ya sé cuándo cambiar de canal po','La firme, {n} sobra en {liga}','Me da lo mismo lo que digan, {n} no aporta na','{n} otra vez en {liga}... no lo cacho'],
        hateF:['{n} en {liga}. Que se lo coman allá po','Menos mal que {n} está en {liga} y no acá','Que {n} se quede en {liga} harto rato']},
    pe:{hate:['¿Otra vez {n}? Paso, causa','{n} en {liga}, qué flojera','Con {n} en el cartel ya sé cuándo cambiar de canal, mano','En serio, {n} sobra en {liga}','Me llega lo que digan, {n} no aporta nada','{n} otra vez en {liga}... qué roche'],
        hateF:['{n} en {liga}. Que se lo coman allá, pe','Menos mal que {n} está en {liga} y no acá','Que {n} se quede en {liga} un buen rato, causa']},
    co:{hate:['¿Otra vez {n}? Paso, parce','{n} en {liga}, qué pereza','Con {n} en el cartel ya sé cuándo cambiar de canal, mor','De una, {n} sobra en {liga}','Me importa un culo lo que digan, {n} no aporta nada','{n} otra vez en {liga}... qué boleta'],
        hateF:['{n} en {liga}. Que se lo coman allá, parce','Menos mal que {n} está en {liga} y no acá','Que {n} se quede en {liga} un buen rato, parcero']},
    car:{hate:['¿Otra vez {n}? Paso, mano','{n} en {liga}, qué fastidio','Con {n} en el cartel ya sé cuándo cambiar de canal, pana','En serio, {n} sobra en {liga}','Me da igual lo que digan, {n} no aporta nada','{n} otra vez en {liga}... qué vaina'],
        hateF:['{n} en {liga}. Que se lo coman allá','Menos mal que {n} está en {liga} y no acá, mano','Que {n} se quede en {liga} un buen rato, pana']},
    neu:{hate:['¿Otra vez {n}? Paso','{n} en {liga}, qué pereza','Con {n} en el cartel ya sé cuándo cambiar de canal','{n} sobra en {liga}','{n} no me aporta nada','{n} otra vez en {liga}... no lo entiendo'],
        hateF:['{n} en {liga}. Que se lo queden','Menos mal que {n} está en {liga} y no en la mía','Que {n} se quede en {liga} mucho tiempo']}
  };
  Object.entries(LU).forEach(([d,o])=>{ if(typeof TWD!=='undefined' && TWD[d]){ add(TWD[d],'hate',o.hate); add(TWD[d],'hateF',o.hateF); } });
  // cruces: no le gusta ninguno de los dos / su favorito contra el que no soporta
  const PV={
    es:{hateBoth:['{a} vs {b}. Ni regalada me la veo','Que pierdan los dos, {a} vs {b}','{a} contra {b}: la batalla para ir a por palomitas... y no volver'], vs:['A ver si {a} le quita la tontería a {b} de una vez','{a}, hazme el favor y manda a casa a {b}','Que {a} le baje los humos a {b}, por favor']},
    ar:{hateBoth:['{a} vs {b}. Ni regalada la miro, che','Que pierdan los dos, {a} vs {b}, boludo','{a} contra {b}: momento ideal para ir al baño'], vs:['A ver si {a} le saca lo agrandado a {b} de una vez','{a}, haceme el favor y mandá a casa a {b}','Que {a} le baje los humos a {b}, por favor te lo pido']},
    mx:{hateBoth:['{a} vs {b}. Ni regalada la veo, wey','Que pierdan los dos, {a} vs {b}','{a} contra {b}: momento para ir por unos tacos'], vs:['A ver si {a} le baja lo mamón a {b} de una vez','{a}, hazme el paro y manda a su casa a {b}','Que {a} le baje los humos a {b}, porfa']},
    cl:{hateBoth:['{a} vs {b}. Ni regalá la veo, weón','Que pierdan los dos po, {a} vs {b}','{a} contra {b}: momento pa ir a buscar las once'], vs:['A ver si {a} le baja lo agrandado a {b} altiro','{a}, hácelo y manda pa la casa a {b}','Que {a} le baje los humos a {b} po']},
    pe:{hateBoth:['{a} vs {b}. Ni regalada la veo, causa','Que pierdan los dos, {a} vs {b}','{a} contra {b}: momento para ir por un ceviche'], vs:['A ver si {a} le baja los humos a {b}, mano','{a}, hazme el favor y manda a su casa a {b}','Que {a} lo calle a {b} de una vez, pe']},
    co:{hateBoth:['{a} vs {b}. Ni regalada la veo, parce','Que pierdan los dos, {a} vs {b}','{a} contra {b}: momento pa ir por unas empanadas'], vs:['A ver si {a} le baja los humos a {b}, parcero','{a}, hágame el favor y mande pa la casa a {b}','Que {a} lo calle a {b} de una, mor']},
    car:{hateBoth:['{a} vs {b}. Ni regalada la veo, mano','Que pierdan los dos, {a} vs {b}','{a} contra {b}: momento para ir por algo de comer, pana'], vs:['A ver si {a} le baja los humos a {b}, mano','{a}, hazme el favor y manda a su casa a {b}','Que {a} lo calle a {b} de una vez, pana']},
  };
  if(typeof TWP_DIA!=='undefined') Object.entries(PV).forEach(([d,o])=>{ if(!TWP_DIA[d]) TWP_DIA[d]={}; add(TWP_DIA[d],'hateBoth',o.hateBoth); add(TWP_DIA[d],'vs',o.vs); });
  // campeones que no les gustan
  if(typeof TWC!=='undefined'){
    add(TWC.es,'hateSoft',['Pues ha ganado {n}. No me alegro, pero bueno','{n} campeón... el año que viene mejor, por favor','No era mi favorito ni de lejos, pero {n} se lo ha llevado','{n} campeón de {liga}. Qué le vamos a hacer']);
    add(TWC.la,'hateSoft',['Ganó {n}. No me alegra, pero bueno','{n} campeón... que el año que viene gane otro, por favor','No era mi favorito ni de cerca, pero {n} se lo llevó','{n} campeón de {liga}. Ni modo']); }
})();
/* ---- más variaciones: los que no gustan (cruces, descenso y campeones) ---- */
export var TW_RELHB={
  es:['{a} vs {b}, ¿no pueden descender los dos?','{a} contra {b} por no bajar. Ojalá bajen ambos','Batalla por la permanencia entre {a} y {b}. Que se vayan los dos, gracias','{a} vs {b}: el que gane también debería bajar','Que alguien me explique por qué solo puede descender uno en el {a} vs {b}'],
  ar:['{a} vs {b}, ¿no pueden descender los dos, che?','{a} contra {b} por no bajar. Ojalá se vayan los dos, boludo','Que bajen los dos, {a} y {b}. Gracias','{a} vs {b}: el que gane también debería irse, posta'],
  mx:['{a} vs {b}, ¿no pueden descender los dos, wey?','{a} contra {b} por no bajar. Ojalá se vayan los dos','Que bajen los dos, {a} y {b}. Gracias, de nada','{a} vs {b}: el que gane también debería bajar, neta'],
  cl:['{a} vs {b}, ¿no pueden descender los dos po?','{a} contra {b} por no bajar. Ojalá se vayan los dos, weón','Que bajen los dos, {a} y {b}. Gracias','{a} vs {b}: el que gane igual debería bajar'],
  pe:['{a} vs {b}, ¿no pueden descender los dos, causa?','{a} contra {b} por no bajar. Ojalá se vayan los dos','Que bajen los dos, {a} y {b}, mano','{a} vs {b}: el que gane también debería bajar, pe'],
  co:['{a} vs {b}, ¿no pueden descender los dos, parce?','{a} contra {b} por no bajar. Ojalá se vayan los dos','Que bajen los dos, {a} y {b}, parcero','{a} vs {b}: el que gane también debería bajar, mor'],
  car:['{a} vs {b}, ¿no pueden descender los dos, mano?','{a} contra {b} por no bajar. Ojalá se vayan los dos','Que bajen los dos, {a} y {b}, pana','{a} vs {b}: el que gane también debería bajar'],
  neu:['{a} vs {b}, ¿no pueden descender los dos?','{a} contra {b} por no bajar. Ojalá bajen ambos','Que bajen los dos, {a} y {b}','{a} vs {b}: el que gane también debería bajar']
};
(function(){
  const add=(obj, cat, list)=>{ if(!obj) return; if(!obj[cat]) obj[cat]=[]; list.forEach(t=>{ if(!obj[cat].includes(t)) obj[cat].push(t); }); };
  // cruces: no soporta a ninguno de los dos
  const HB={
    es:['{a} vs {b}, otra victoria para los sordos','{a} vs {b}. Hoy gana el que antes se calle','{a} contra {b}: lo bueno es que uno de los dos pierde seguro','{a} vs {b}. Ni con subtítulos me lo trago','Si gana {a} malo, si gana {b} peor. Vaya cruce','{a} vs {b}, la batalla perfecta para ir a mear','{a} vs {b}. Que alguien avise cuando acabe','Ojalá un empate y descalifiquen a los dos: {a} vs {b}','{a} contra {b}. Hoy sufren mis oídos'],
    ar:['{a} vs {b}, otra victoria para los sordos, che','{a} vs {b}. Gana el que primero se calle','{a} contra {b}: al menos uno pierde seguro, boludo','{a} vs {b}. Ni con subtítulos me lo banco','Si gana {a} mal, si gana {b} peor. Qué cruce de mierda','{a} vs {b}, ideal para ir a cebar unos mates','{a} vs {b}. Avísenme cuando termine'],
    mx:['{a} vs {b}, otra victoria para los sordos, wey','{a} vs {b}. Gana el que se calle primero','{a} contra {b}: al menos uno pierde seguro','{a} vs {b}. Ni con subtítulos me lo aviento','Si gana {a} mal, si gana {b} peor. Qué hueva de cruce','{a} vs {b}, ideal para ir por unos tacos','{a} vs {b}. Avísenme cuando acabe, carnal'],
    cl:['{a} vs {b}, otra victoria pa los sordos','{a} vs {b}. Gana el que se calle primero po','{a} contra {b}: al menos uno pierde seguro, weón','{a} vs {b}. Ni con subtítulos me la puedo','Si gana {a} mal, si gana {b} peor. Qué fome el cruce','{a} vs {b}, ideal pa ir a buscar las once','{a} vs {b}. Avísenme cuando termine po'],
    pe:['{a} vs {b}, otra victoria para los sordos, causa','{a} vs {b}. Gana el que se calle primero','{a} contra {b}: al menos uno pierde seguro, mano','{a} vs {b}. Ni con subtítulos me lo paso','Si gana {a} mal, si gana {b} peor. Qué roche de cruce','{a} vs {b}, ideal para ir por un ceviche','{a} vs {b}. Avísenme cuando acabe, pe'],
    co:['{a} vs {b}, otra victoria para los sordos, parce','{a} vs {b}. Gana el que se calle primero','{a} contra {b}: al menos uno pierde seguro, mor','{a} vs {b}. Ni con subtítulos me lo aguanto','Si gana {a} mal, si gana {b} peor. Qué cruce tan maluco','{a} vs {b}, ideal pa ir por unas empanadas','{a} vs {b}. Me avisan cuando acabe, parcero'],
    car:['{a} vs {b}, otra victoria para los sordos, mano','{a} vs {b}. Gana el que se calle primero','{a} contra {b}: al menos uno pierde seguro, pana','{a} vs {b}. Ni con subtítulos me lo aguanto','Si gana {a} mal, si gana {b} peor. Qué vaina de cruce','{a} vs {b}, ideal para ir a comer algo','{a} vs {b}. Me avisan cuando acabe'],
    neu:['{a} vs {b}, otra victoria para los sordos','{a} vs {b}. Gana el que se calle primero','{a} contra {b}: al menos uno pierde seguro','Si gana {a} mal, si gana {b} peor','{a} vs {b}. Avisen cuando termine']
  };
  if(typeof TWP_DIA!=='undefined') Object.entries(HB).forEach(([d,l])=>{ if(!TWP_DIA[d]) TWP_DIA[d]={}; add(TWP_DIA[d],'hateBoth',l); });
  // campeón que no les gusta
  const CH={
    es:['Ha ganado {n}. Me voy a dormir','{n} {cw} de {liga}. El año que viene no veo la liga','No me lo creo: {n} campeón. Qué asco de temporada','{n} campeón… pues nada, a esperar a la siguiente','Enhorabuena a {n}, supongo. Yo me quedo con los demás','{n} campeón de {liga}. Hay cosas que no se entienden','Si {n} es campeón, algo estamos haciendo mal','Pues {n} {cw}. Ni lo celebro ni lo lloro, me da igual','Temporada para olvidar: gana {n}'],
    ar:['Ganó {n}. Me voy a dormir, che','{n} {cw} de {liga}. El año que viene no la miro','No lo puedo creer: {n} campeón. Qué temporada de mierda','{n} campeón… bueno, a esperar la próxima, boludo','Felicitaciones a {n}, supongo. Yo me quedo con los otros','{n} campeón de {liga}. Hay cosas que no se entienden, loco','Si {n} es campeón algo estamos haciendo mal, posta'],
    mx:['Ganó {n}. Me voy a dormir, wey','{n} {cw} de {liga}. El año que viene no la veo','No manches: {n} campeón. Qué temporada tan culera','{n} campeón… ni modo, a esperar la siguiente','Felicidades a {n}, supongo. Yo me quedo con los demás','{n} campeón de {liga}. Hay cosas que no se entienden, neta','Si {n} es campeón algo estamos haciendo mal, carnal'],
    cl:['Ganó {n}. Me voy a acostar po','{n} {cw} de {liga}. El otro año no la veo','No puede ser: {n} campeón. Qué temporada más fome, weón','{n} campeón… ya, a esperar la otra','Felicitaciones a {n}, supongo. Yo me quedo con los otros','{n} campeón de {liga}. Hay cosas que no se cachan','Si {n} es campeón algo estamos haciendo mal po'],
    pe:['Ganó {n}. Me voy a dormir, causa','{n} {cw} de {liga}. El otro año no la veo','No puede ser: {n} campeón. Qué roche de temporada','{n} campeón… ya fue, a esperar la siguiente','Felicitaciones a {n}, supongo. Yo me quedo con los demás, mano','{n} campeón de {liga}. Hay cosas que no se entienden','Si {n} es campeón algo estamos haciendo mal, pe'],
    co:['Ganó {n}. Me voy a dormir, parce','{n} {cw} de {liga}. El otro año no la veo','No puede ser: {n} campeón. Qué temporada tan maluca','{n} campeón… ni modo, a esperar la siguiente','Felicitaciones a {n}, supongo. Yo me quedo con los demás, mor','{n} campeón de {liga}. Hay cosas que no se entienden','Si {n} es campeón algo estamos haciendo mal, parcero'],
    car:['Ganó {n}. Me voy a dormir, mano','{n} {cw} de {liga}. El otro año no la veo','No puede ser: {n} campeón. Qué vaina de temporada','{n} campeón… ni modo, a esperar la siguiente','Felicidades a {n}, supongo. Yo me quedo con los demás, pana','{n} campeón de {liga}. Hay cosas que no se entienden','Si {n} es campeón algo estamos haciendo mal']
  };
  if(typeof TWC_DIA!=='undefined' && typeof TWC!=='undefined'){
    add(TWC.es,'hateSoft',CH.es); add(TWC.la,'hateSoft',['Ganó {n}. Me voy a dormir','{n} {cw} de {liga}. El año que viene no la veo','{n} campeón… a esperar la siguiente','Si {n} es campeón algo estamos haciendo mal']);
    ['ar','mx','cl','pe','co','car'].forEach(d=>{ if(!TWC_DIA[d]) TWC_DIA[d]={}; add(TWC_DIA[d],'hateSoft',CH[d]); }); }
  // Internacional
  if(typeof TWI!=='undefined'){
    add(TWI.es,'hateSoft',['Campeón del mundo {n}. Qué año más raro','{n} gana la Inter. No lo celebro, pero bueno','{n} campeón del mundo… me voy a dormir','La Inter para {n}. El año que viene a por otro campeón']);
    add(TWI.la,'hateSoft',['Campeón del mundo {n}. Qué año más raro','{n} ganó la Inter. No lo festejo, pero bueno','{n} campeón del mundo… me voy a dormir','La Inter para {n}. El año que viene que gane otro']); }
})();
(function(){   // v1.1.2: más tuits positivos/negativos y quejas por extraplayers que no gustan
  const add=(o,c,l)=>{ if(o) o[c]=(o[c]||[]).concat(l); };
  const LU={
    es:{ fav:['Ver a {n} en {liga} me arregla el año entero','{n} confirmado. Ya tengo plan para cada jornada','Lo de fichar a {n} es un acierto de manual','{n} en {liga}: la organización sabe lo que hace','Con {n} esta temporada pinta a histórica','Que alguien me pellizque: {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más?','No sé qué le veis a {n}, de verdad','{n} en {liga} me quita bastantes ganas','Cada vez que sale {n} cambio de vídeo, este año igual','{n} no tiene nivel para {liga}, lo siento','Fichaje de {n}: el error de la temporada'] },
    ar:{ fav:['Ver a {n} en {liga} me salva el año, loco','{n} confirmado. Ya tengo plan para todas las fechas','Traer a {n} fue un golazo','{n} en {liga}: la organización la tiene clara','Con {n} esta temporada pinta histórica, posta','Pellízquenme: {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más, loco?','No sé qué le ven a {n}, posta','{n} en {liga} me baja bastante la manija','Cada vez que sale {n} paso el video, este año igual','{n} no da el nivel para {liga}, perdón','Traer a {n}: el error de la temporada'] },
    mx:{ fav:['Ver a {n} en {liga} me salva el año, neta','{n} confirmado. Ya tengo plan para cada jornada','Traer a {n} fue un acierto bien cabrón','{n} en {liga}: la organización sí sabe','Con {n} esta temporada pinta histórica, carnal','Pellízquenme: {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más, wey?','No sé qué le ven a {n}, la neta','{n} en {liga} me quita las ganas','Cada que sale {n} le adelanto, este año igual','{n} no tiene nivel para {liga}, ni modo','Traer a {n}: la regada de la temporada'] },
    cl:{ fav:['Ver a {n} en {liga} me salva el año po','{n} confirmado. Ya tengo panorama pa cada fecha','Traer a {n} fue un acierto, weón','{n} en {liga}: la organización cacha','Con {n} esta temporada pinta histórica','Pellízquenme: {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más po?','No cacho qué le ven a {n}','{n} en {liga} me quita las ganas, weón','Cada vez que sale {n} me salto el video','{n} no tiene nivel pa {liga}, sorry','Traer a {n}: la cagada de la temporada'] },
    pe:{ fav:['Ver a {n} en {liga} me salva el año, causa','{n} confirmado. Ya tengo plan para cada fecha','Traer a {n} fue un golazo pe','{n} en {liga}: la organización sabe','Con {n} esta temporada pinta histórica','Asu, {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más, causa?','No sé qué le ven a {n}','{n} en {liga} me quita las ganas pe','Cada vez que sale {n} me salto el video','{n} no tiene nivel para {liga}, sorry','Traer a {n}: el roche de la temporada'] },
    co:{ fav:['Ver a {n} en {liga} me salva el año, parce','{n} confirmado. Ya tengo plan para cada jornada','Traer a {n} fue una chimba','{n} en {liga}: la organización sí sabe','Con {n} esta temporada pinta histórica, parcero','Uff, {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más, parce?','No sé qué le ven a {n}, la verdad','{n} en {liga} me quita las ganas','Cada vez que sale {n} me salto el video','{n} no tiene nivel para {liga}, qué pena','Traer a {n}: la embarrada de la temporada'] },
    car:{ fav:['Ver a {n} en {liga} me salva el año, pana','{n} confirmado. Ya tengo plan para cada jornada','Traer a {n} fue una nota','{n} en {liga}: la organización sí sabe','Con {n} esta temporada pinta histórica','Qué nota, {n} en {liga} 🔥'],
         hate:['{n} otra vez… ¿no había nadie más, pana?','No sé qué le ven a {n}, chamo','{n} en {liga} me quita las ganas','Cada vez que sale {n} me salto el video','{n} no tiene nivel para {liga}, qué vaina','Traer a {n}: la peor vaina de la temporada'] },
    neu:{ fav:['{n} en {liga}, gran noticia para la temporada','Fichaje acertadísimo el de {n}','Con {n} esta liga gana mucho'],
          hate:['{n} no me convence nada para {liga}','No entiendo el fichaje de {n}','{n} en {liga}, decisión muy discutible'] } };
  for(const d in LU) for(const c in LU[d]) add(TWD[d], c, LU[d][c]);

  const PB={ both:['{a} vs {b}: la tengo marcada en rojo en el calendario','Dos bestias, {a} y {b}, frente a frente. Gracias FMS','{a} vs {b} y que la réplica la pidan los jueces, que yo no','Si {a} vs {b} no es la mejor de la jornada, me retiro'],
    hateBoth:['{a} vs {b}, el momento del baño','{a} contra {b}, ni regalada','Con {a} vs {b} me pongo a hacer otra cosa','{a} vs {b}: dos que no me dicen nada'],
    vs:['Ojalá {a} le pase por encima a {b}','{a} tiene a {b} comiendo de su mano','Que {a} le dé una lección a {b}','Si gana {b} a {a} me borro la app'],
    fav:['{a} vs {b}: solo puede ganar uno y es {a}','{a} va a dejar a {b} sin respuesta','Lo que va a hacer {a} con {b} va a ser historia','{a} contra {b}, la batalla que justifica la jornada'],
    epNo:['{x} de extraplayer… vaya forma de bajar el nivel de {liga}','Meter a {x} de extraplayer en {liga} es una falta de respeto a la liga','{x} vs {a} en {liga}… esa batalla me la salto','¿Quién ha decidido que {x} sea extraplayer? Que dé explicaciones','{x} de extraplayer es un regalo de puntos para {a}','Con {x} de extraplayer, {liga} pierde credibilidad','Poner a {x} contra {a} en {liga}… no tiene sentido'] };
  for(const c in PB) TWP_BASE[c]=(TWP_BASE[c]||[]).concat(PB[c]);
  const PD={
    es:{ both:['Tío, {a} vs {b}. Me tiemblan las piernas'], hateBoth:['{a} vs {b}… qué pereza, tío'], fav:['Venga {a}, que a {b} le revientas, tío'], vs:['Que {a} le dé un repaso a {b}, por favor'],
         epNo:['Tío, ¿{x} de extraplayer? Qué vergüenza ajena','{x} de extraplayer en {liga}… menudo chiste','Ver a {x} de extraplayer me da ganas de quitar {liga}','{x} contra {a}… paso de ver esa, tío','Lo de {x} de extraplayer no hay por dónde cogerlo'] },
    ar:{ both:['{a} vs {b}, loco. Me tiemblan las patas'], hateBoth:['{a} vs {b}… qué paja, loco'], fav:['Dale {a}, que a {b} lo bailás'], vs:['Que {a} lo baile a {b}, por favor'],
         epNo:['¿{x} de extraplayer, loco? Qué vergüenza','{x} de extraplayer en {liga}… un chiste','Ver a {x} de extraplayer me dan ganas de no mirar {liga}','{x} contra {a}… esa ni en pedo la miro'] },
    mx:{ both:['{a} vs {b}, no manches. Me tiemblan las piernas'], hateBoth:['{a} vs {b}… qué flojera, wey'], fav:['Órale {a}, que a {b} le pones una chinga'], vs:['Que {a} le ponga una revolcada a {b}'],
         epNo:['¿{x} de extraplayer, wey? Qué oso','{x} de extraplayer en {liga}… qué mal plan','Ver a {x} de extraplayer me quita las ganas de ver {liga}','{x} contra {a}… esa ni de chiste la veo'] },
    cl:{ both:['{a} vs {b}, weón. Me tiritan las patas'], hateBoth:['{a} vs {b}… qué lata po'], fav:['Vamos {a}, que a {b} lo dejai callado'], vs:['Que {a} lo deje en el suelo a {b} po'],
         epNo:['¿{x} de extraplayer, weón? Qué vergüenza','{x} de extraplayer en {liga}… una talla','Ver a {x} de extraplayer me quita las ganas de ver {liga}','{x} contra {a}… esa ni cagando la veo'] },
    pe:{ both:['{a} vs {b}, causa. Me tiemblan las piernas'], hateBoth:['{a} vs {b}… qué aburrido, causa'], fav:['Vamos {a}, que a {b} lo dejas mudo pe'], vs:['Que {a} lo deje en nada a {b}, causa'],
         epNo:['¿{x} de extraplayer, causa? Qué roche','{x} de extraplayer en {liga}… una broma pe','Ver a {x} de extraplayer me quita las ganas de ver {liga}','{x} contra {a}… esa ni la veo, causa'] },
    co:{ both:['{a} vs {b}, parce. Me tiemblan las piernas'], hateBoth:['{a} vs {b}… qué pereza, parce'], fav:['Vamos {a}, que a {b} lo dejas callado, parce'], vs:['Que {a} lo acabe a {b}, parcero'],
         epNo:['¿{x} de extraplayer, parce? Qué boleta','{x} de extraplayer en {liga}… qué embarrada','Ver a {x} de extraplayer me quita las ganas de ver {liga}','{x} contra {a}… esa ni la veo, parce'] },
    car:{ both:['{a} vs {b}, pana. Me tiemblan las piernas'], hateBoth:['{a} vs {b}… qué ladilla, pana'], fav:['Dale {a}, que a {b} lo dejas loco'], vs:['Que {a} acabe con {b}, pana'],
         epNo:['¿{x} de extraplayer, pana? Qué pena ajena','{x} de extraplayer en {liga}… qué vaina tan mala','Ver a {x} de extraplayer me quita las ganas de ver {liga}','{x} contra {a}… esa vaina no la veo'] },
    neu:{ epNo:['{x} como extraplayer de {liga} me parece un error','No veo a {x} al nivel de {liga}'] } };
  for(const d in PD){ if(!TWP_DIA[d]) TWP_DIA[d]={}; for(const c in PD[d]) add(TWP_DIA[d], c, PD[d][c]); }

  add(TWC.es,'fan',['{n} campeón y yo con lágrimas en los ojos 🏆','Lo de {n} esta temporada es para enmarcar','{n}, {cw} de {liga}. Que lo sepa todo el mundo 🔥','Os lo dije en la J1: {n} campeón']);
  add(TWC.la,'fan',['{n} campeón y yo con lágrimas en los ojos 🏆','Lo de {n} esta temporada es para enmarcar','{n}, {cw} de {liga}. Que lo sepa todo el mundo 🔥','Se los dije en la fecha 1: {n} campeón']);
  add(TWC.es,'hateSoft',['{n} campeón… bueno, otra vez será','Pues {n} campeón. No me hace ni gracia, pero vale','{n} se lleva {liga}. Yo esperaba a otro, la verdad','Ha ganado {n}. Mañana será otro día']);
  add(TWC.la,'hateSoft',['{n} campeón… bueno, será la próxima','Y bueno, {n} campeón. No me gusta, pero dale','{n} se lleva {liga}. Yo esperaba otro, la verdad','Ganó {n}. Mañana será otro día']);
})();
export var TW_HATEGEN={
  es:['{a} vs {b}… ¿en serio? Qué pereza de batalla','Ni {a} ni {b}. Me salto esta','{a} contra {b}, la batalla para ir al baño','Quién ha pedido un {a} vs {b}? Nadie','{a} vs {b} va a ser un 3-0 aburridísimo','Se viene {a} vs {b} y yo cambio de canal','{liga} cada año peor. Mira este {a} vs {b}','{a} y {b} rimando lo mismo de siempre. Paso'],
  la:['{a} vs {b}… ¿en serio? Qué paja esa batalla','Ni {a} ni {b}. Me salteo esta','{a} contra {b}, la batalla para ir al baño','¿Quién pidió un {a} vs {b}? Nadie','{a} vs {b} va a ser un 3-0 aburridísimo','Se viene {a} vs {b} y yo cambio de stream','{liga} cada año peor. Miren este {a} vs {b}','{a} y {b} rimando lo mismo de siempre. Paso']
};
