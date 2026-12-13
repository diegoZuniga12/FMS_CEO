import { poPosIds } from '../competiciones/ascenso.js'
import { isWS, ldef, nrm } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { CH_COUNTRY } from '../datos/textos/campeon.js'
import { uqPush } from '../eventos/unicos.js'
import { fby, fname, state } from '../nucleo/estado.js'

/* =========================================================================
   TRASPASOS: la primera temporada de un competidor en una liga que no es la suya puede salir un éxito o un fracaso.
   Aleatorio: 10% de que pase algo y, si pasa, 50/50. Fijos (TRF_FIXED): siempre la primera temporada en esa liga
   (1 = éxito, -1 = fracaso, 0 = siempre pasa pero 50/50). No se dice nada hasta acabar la última jornada;
   si al año siguiente sigue en esa liga, mantiene la pasiva / el nerfeo.
========================================================================= */
export var TRF_P=0.10;
export var TRF_FX={good:{views:1.10, ptb:1.05}, bad:{views:0.70, ptb:0.92}};
export var TRF_PTB={};
export var TRF_FIXED={
  'Skone':{fms_mexico:1}, 'Marithea':{fms_mexico:1}, 'Zasko':{fms_argentina:1}, 'Trueno':{fms_espana:1}, 'Teorema':{fms_argentina:1, fms_espana:1},
  'El Menor':{fms_peru:1, fms_colombia:-1}, 'Chuty':{fms_mexico:0}, 'Force':{fms_mexico:1}, 'Mecha':{fms_espana:1}, 'Vijay Kesh':{fms_mexico:1}, 'KG':{fms_mexico:1},
  'Sara Socas':{fms_caribe:1, fms_argentina:1}, 'Jaze':{fms_argentina:1}, 'Cacha':{fms_mexico:-1, fms_peru:1}, 'Nitro':{fms_argentina:-1, fms_espana:-1},
  'Rapder':{fms_argentina:-1}, 'Gazir':{fms_colombia:1, fms_argentina:-1}, 'Wos':{fms_mexico:-1}, 'Tirpa':{fms_mexico:-1}, 'Larrix':{fms_colombia:1, fms_mexico:1},
  'Replik':{fms_mexico:-1}, 'Stuart':{fms_colombia:1, fms_chile:1}, 'Kodigo':{fms_caribe:1}, 'Metalingüística':{fms_caribe:1}, 'Letra':{fms_caribe:1}, 'Errecé':{fms_caribe:1}, 'Abel':{fms_mexico:-1}, 'Navas':{fms_mexico:-1}, 'Segrelles':{fms_mexico:-1}, 'CTZ':{fms_mexico:-1},
};
export function trfFixed(f, k){ const e=Object.keys(TRF_FIXED).find(n=>nrm(n)===nrm(f.name)); return e && TRF_FIXED[e][k]!==undefined ? TRF_FIXED[e][k] : undefined; }
export function trfWasIn(id, k){ return state.seasons.slice(0,-1).some(o=>o.leagues && o.leagues[k] && (o.leagues[k].competitors||[]).includes(id)); }
export function trfInit(s, L, k){ if(isWS(k) || !ldef(k).countries) return;
  L.competitors.forEach(id=>{ const f=fby(id); if(!f) return; if(!f.trf) f.trf={}; if(f.trf[k]) return;
    if(trfWasIn(id,k)){ f.trf[k]={y:-1, res:0}; return; }
    const fx=trfFixed(f,k); let res=0;
    if(fx!==undefined) res = fx===0 ? (Math.random()<0.5?1:-1) : fx;
    else if(!ldef(k).countries.includes(fHome(f)) && Math.random()<TRF_P) res = Math.random()<0.5?1:-1;
    f.trf[k]={y:s.year, res, fixed:fx!==undefined}; }); }
// 1 éxito / -1 fracaso / 0 nada: activo la temporada del debut y la siguiente
export function trfRes(f, k, y){ const t=f && f.trf && f.trf[k]; if(!t || !t.res) return 0; return (y===t.y || y===t.y+1) ? t.res : 0; }
export function trfReveal(s, L, d){ if(isWS(L.key)) return;
  L.competitors.forEach(id=>{ const f=fby(id); const t=f && f.trf && f.trf[L.key]; if(!t || !t.res || t.y!==s.year) return;
    const rel=(L.relegated||[]).includes(id), po=poPosIds(s,L).includes(id);
    if(f.name==='Skone' && L.key==='fms_mexico' && (rel || po)) return;   // Skone: solo si no desciende ni va al Vida o muerte
    t.shown=true; uqPush(s, {day:d+1, type:'trf', key:L.key, fid:id, res:t.res, rel}); }); }
export function trfTxtObj(ev){ const k=ev.key; return {n:fname(ev.fid), liga:ldef(k).name, pais:(ldef(k).countries||[''])[0], g:(CH_COUNTRY[k]||['',''])[1]}; }
export var TRF_TXT={
  good:['La temporada de {n} en {liga} ha sido un éxito: el público de {pais} le ha adoptado como uno más.','{n} se ha ganado a la afición de {pais}. Sus batallas en {liga} han sido de lo más visto del año.','Nadie se lo esperaba, pero {n} ha encajado a la perfección en {liga}: llenazo y redes revolucionadas cada vez que salía.'],
  bad:['La temporada de {n} en {liga} ha sido un fracaso: nunca llegó a conectar con el público de {pais}.','{n} no ha funcionado en {liga}. Las visitas de sus batallas se desplomaron y las redes no se lo han perdonado.','El experimento de {n} en {liga} ha salido mal: el público de {pais} no le ha comprado en toda la temporada.']
};
export var TW_TRF={
  es:{ good:['{n} se ha ganado al público de {pais}. Cómo le ha sentado {liga}','Qué bien le está yendo a {n} en {liga}, la gente le adora','{n} en {liga} es otra cosa. Cada batalla suya es un evento','No sé qué tiene {n} con el público de {pais} pero funciona','{n} ha nacido para competir en {liga}','Lo de {n} en {liga} es un acierto total'],
       goodFan:['Os dije que {n} iba a reventar {liga} 🔥','Mi {n} conquistando {pais}. Qué orgullo','{n} demostrando en {liga} que vale para cualquier liga del mundo'],
       bad:['{n} no termina de conectar con el público de {pais}','Las batallas de {n} en {liga} se me hacen eternas','{n} en {liga} no funciona. Que alguien lo diga','Qué decepción {n} en {liga}. Esperaba mucho más','Cada vez que sale {n} en {liga} cambio de directo','El público de {pais} no traga a {n} y se nota','Fichar a {n} para {liga} ha sido un error'],
       badHate:['Ya lo dije en el line up: {n} en {liga} era mala idea','{n} haciendo el ridículo en {liga}. Lo veía venir','Otra jornada aguantando a {n}. ¿Cuándo acaba la temporada?'],
       luGood:['¡Renuevan a {n} en {liga}! Después de la temporada que se marcó era obligatorio 🔥','{n} sigue en {liga}. Lo mejor del cartel','Menos mal que se queda {n}, la temporada pasada la rompió','{n} otro año en {liga}. Bien hecho'],
       luGoodFan:['¡SE QUEDA {n}! 🔥🔥 Lo sabía','Mi {n} otro año más en {liga}. Qué felicidad','{n} renovado. No había otra opción después de lo del año pasado ❤️'],
       luBad:['¿Otra vez {n} en {liga}? ¿No visteis la temporada pasada?','No me puedo creer que repita {n} en {liga} después del desastre del año pasado','{n} otro año en {liga}… ya me estoy aburriendo y no ha empezado','¿Quién ha decidido renovar a {n} en {liga}? Explicaciones ya','Repite {n}. Pues nada, otro año cambiando de directo en sus batallas'],
       luBadHate:['NO. Otra vez {n} no, por favor','{n} otro año en {liga}. Me borro','Lo de renovar a {n} es una tomadura de pelo','El año pasado nadie le soportaba y lo renuevan. {liga} en caída libre'] },
  la:{ good:['{n} se ganó al público de {pais}. Qué bien le sentó {liga}','Qué bien le está yendo a {n} en {liga}, la gente lo ama','{n} en {liga} es otra cosa. Cada batalla suya es un evento','No sé qué tiene {n} con el público de {pais} pero funciona','{n} nació para competir en {liga}','Lo de {n} en {liga} es un acierto total'],
       goodFan:['Les dije que {n} iba a reventar {liga} 🔥','Mi {n} conquistando {pais}. Qué orgullo','{n} demostrando en {liga} que sirve para cualquier liga del mundo'],
       bad:['{n} no termina de conectar con el público de {pais}','Las batallas de {n} en {liga} se me hacen eternas','{n} en {liga} no funciona. Que alguien lo diga','Qué decepción {n} en {liga}. Esperaba mucho más','Cada vez que sale {n} en {liga} cambio de stream','El público de {pais} no se banca a {n} y se nota','Traer a {n} a {liga} fue un error'],
       badHate:['Ya lo dije en el line up: {n} en {liga} era mala idea','{n} haciendo el ridículo en {liga}. Lo veía venir','Otra fecha aguantando a {n}. ¿Cuándo termina la temporada?'],
       luGood:['¡Renuevan a {n} en {liga}! Después de la temporada que se mandó era obligatorio 🔥','{n} sigue en {liga}. Lo mejor del cartel','Menos mal que se queda {n}, la temporada pasada la rompió','{n} otro año en {liga}. Bien ahí'],
       luGoodFan:['¡SE QUEDA {n}! 🔥🔥 Lo sabía','Mi {n} otro año más en {liga}. Qué felicidad','{n} renovado. No había otra opción después de lo del año pasado ❤️'],
       luBad:['¿Otra vez {n} en {liga}? ¿No vieron la temporada pasada?','No puedo creer que repita {n} en {liga} después del desastre del año pasado','{n} otro año en {liga}… ya me aburrí y no empezó','¿Quién decidió renovar a {n} en {liga}? Queremos explicaciones','Repite {n}. Bueno, otro año cambiando de stream en sus batallas'],
       luBadHate:['NO. Otra vez {n} no, por favor','{n} otro año en {liga}. Me borro','Lo de renovar a {n} es una tomada de pelo','El año pasado nadie lo soportaba y lo renuevan. {liga} en caída libre'] }
};
// otros módulos no pueden reasignar estas variables directamente
export function ponerTrfPtb(valor){ TRF_PTB=valor; return valor; }
