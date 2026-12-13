import { pick } from '../datos/generador-freestylers.js'
import { cur, state } from '../nucleo/estado.js'
import { pantalla } from '../nucleo/puente.js'
import { twDia } from '../redes/textos.js'
import { djBy, intlDjCands } from './djs.js'
import { spkBy, spkList } from './hosts.js'
import { jdAutoList, jdConflict } from './jurados.js'

/* ---- staff del Internacional: menú con Speakers, DJ y Jurado; cada uno en su propia ventana ---- */
export function istInit(){ const s=cur();
  if(!state.ui.ispk || !state.ui.ispk.length) state.ui.ispk=intlSpkCands(s).sort((a,b)=>spkBy(b).cost-spkBy(a).cost).slice(0,intlSpkMax(s));
  const dc=intlDjCands(s); if(!state.ui.idj || !dc.includes(state.ui.idj)) state.ui.idj=dc.sort((a,b)=>djBy(b).cost-djBy(a).cost)[0]||null;
  if(!state.ui.ijd || !state.ui.ijd.length){ const out=jdAutoList(s); state.ui.ijd=out; } }
export function intlJdNeed(s){ return Math.max(1, Math.min(5, jdAutoList(s).length)); }   // con conflictos (Quesada) puede que no se lleguen a 5
export function istReady(){ const s=cur(); const sp=(state.ui.ispk||[]).length===intlSpkMax(s); const dj=!intlDjCands(s).length || !!state.ui.idj; const jd=(state.ui.ijd||[]).length===intlJdNeed(s); return {sp,dj,jd,all:sp&&dj&&jd}; }
export function istConfirm(){ const s=cur(); if(!istReady().all) return;
  s.intl.speakers=(state.ui.ispk||[]).slice(); s.intl.spkDone=true; s.intl.dj=state.ui.idj||null; s.intl.judges=(state.ui.ijd||[]).slice(); s.intl.jdDone=true;
  state.ui.ispk=[]; state.ui.idj=null; state.ui.ijd=[]; pantalla.closeModal(); pantalla.toast('Staff del Internacional confirmado.'); pantalla.render(); }
export function elegirSpeaker(n){ const s=cur(), sel=state.ui.ispk||[], max=intlSpkMax(s);
  if(!sel.includes(n) && sel.length>=max){ pantalla.toast(`Solo puedes elegir ${max} speakers. Quita uno primero.`); return; }
  state.ui.ispk=sel.includes(n) ? sel.filter(x=>x!==n) : [...sel, n]; pantalla.render(); }
export function elegirDj(n){ state.ui.idj=n; pantalla.render(); }
export function elegirJurado(n){ const sel=state.ui.ijd||[];
  if(sel.includes(n)){ state.ui.ijd=sel.filter(x=>x!==n); pantalla.render(); return; }
  if(sel.length>=5){ pantalla.toast('Ya tienes 5 jurados. Quita uno primero.'); return; }
  const c=jdConflict(sel,n); if(c){ pantalla.toast(c+'.'); return; }
  state.ui.ijd=[...sel, n]; pantalla.render(); }
export function elegirJuradoAuto(){ state.ui.ijd=jdAutoList(cur()); pantalla.render(); }
/* ---- tuits sobre los jurados ---- */
export var TW_JD={
  bad:{es:['Qué mal vota {n}, por favor que lo despidan ya','{n} de jurado es un chiste. Fuera ya','¿Quién puso a {n} a juzgar? Vaya votos','Otra jornada más votando fatal, {n}. Despedidlo'],
    ar:['Qué mal vota {n}, boludo, que lo echen ya','{n} de jurado es un chiste, che. Afuera','¿Quién puso a {n} a juzgar? Cualquiera los votos','Otra jornada votando para el orto, {n}. Échenlo'],
    mx:['Qué mal vota {n}, por favor ya córranlo','{n} de jurado es un chiste, wey. Fuera','¿Quién puso a {n} a juzgar? No mamen con esos votos','Otra jornada votando del asco, {n}. Ya córranlo'],
    cl:['Qué mal vota {n}, que lo echen altiro','{n} de jurado es una talla, weón. Fuera','¿Quién puso a {n} a juzgar? Qué votos más malos po','Otra jornada votando como el pico, {n}. Échenlo'],
    pe:['Qué mal vota {n}, que lo boten ya, causa','{n} de jurado es un chiste, mano. Fuera','¿Quién puso a {n} a juzgar? Qué roche esos votos','Otra jornada votando fatal, {n}. Bótenlo'],
    co:['Qué mal vota {n}, parce, que lo echen ya','{n} de jurado es un chiste, mor. Fuera','¿Quién puso a {n} a juzgar? Qué votos tan malos','Otra jornada votando horrible, {n}. Sáquenlo'],
    car:['Qué mal vota {n}, mano, que lo boten ya','{n} de jurado es un chiste, pana. Fuera','¿Quién puso a {n} a juzgar? Qué votos','Otra jornada votando malísimo, {n}. Sáquenlo'],
    neu:['Qué mal vota {n}, que lo despidan ya','{n} de jurado es un chiste','¿Quién puso a {n} a juzgar?','Otra jornada votando fatal, {n}']},
  favJ:{es:['Para haber puesto a {n} de jurado, mejor meterlo en {liga}','¿{n} de jurado? Lo quiero compitiendo, no votando','Qué desperdicio tener a {n} en la mesa y no en la tarima'],
    ar:['Para poner a {n} de jurado, mejor metelo en {liga}, che','¿{n} de jurado? Lo quiero compitiendo, boludo','Qué desperdicio tener a {n} en la mesa y no arriba del escenario'],
    mx:['Para poner a {n} de jurado, mejor métanlo en {liga}, wey','¿{n} de jurado? Lo quiero compitiendo, no votando','Qué desperdicio tener a {n} en la mesa y no en la tarima, neta'],
    cl:['Para poner a {n} de jurado, mejor métanlo en {liga} po','¿{n} de jurado? Lo quiero compitiendo, weón','Qué desperdicio tener a {n} en la mesa y no en la tarima'],
    pe:['Para poner a {n} de jurado, mejor métanlo en {liga}, causa','¿{n} de jurado? Lo quiero compitiendo, mano','Qué desperdicio tener a {n} en la mesa y no en la tarima'],
    co:['Para poner a {n} de jurado, mejor métanlo en {liga}, parce','¿{n} de jurado? Lo quiero compitiendo, mor','Qué desperdicio tener a {n} en la mesa y no en tarima'],
    car:['Para poner a {n} de jurado, mejor métanlo en {liga}, mano','¿{n} de jurado? Lo quiero compitiendo, pana','Qué desperdicio tener a {n} en la mesa'],
    neu:['Para poner a {n} de jurado, mejor metedlo en {liga}','¿{n} de jurado? Lo quiero compitiendo','Qué desperdicio tener a {n} en la mesa']},
  hateJ:{es:['Al menos {n} desde el jurado molesta menos','Mejor {n} en la mesa que en la tarima, la verdad','{n} de jurado: así no lo tenemos que ver batallar'],
    ar:['Al menos {n} desde el jurado molesta menos, che','Mejor {n} en la mesa que arriba del escenario, la verdad','{n} de jurado: así no lo vemos batallar, joya'],
    mx:['Al menos {n} desde el jurado molesta menos, wey','Mejor {n} en la mesa que en la tarima, neta','{n} de jurado: así no lo vemos batallar, chido'],
    cl:['Al menos {n} desde el jurado molesta menos po','Mejor {n} en la mesa que en la tarima, la verdad','{n} de jurado: así no lo vemos batallar, bacán'],
    pe:['Al menos {n} desde el jurado molesta menos, causa','Mejor {n} en la mesa que en la tarima','{n} de jurado: así no lo vemos batallar, chévere'],
    co:['Al menos {n} desde el jurado molesta menos, parce','Mejor {n} en la mesa que en tarima','{n} de jurado: así no lo vemos batallar, bacano'],
    car:['Al menos {n} desde el jurado molesta menos, mano','Mejor {n} en la mesa que en la tarima','{n} de jurado: así no lo vemos batallar, chévere'],
    neu:['Al menos {n} desde el jurado molesta menos','Mejor {n} en la mesa que en la tarima','{n} de jurado: así no lo vemos batallar']},
  intl:{es:['¿{k} jurados de {c} en la Inter? Así cualquiera','{k} de {c} en la mesa del Internacional. Qué casualidad','Jurado de la Inter con {k} de {c}. Ya sabemos quién gana'],
    la:['¿{k} jurados de {c} en la Inter? Así cualquiera','{k} de {c} en la mesa del Internacional. Qué casualidad, eh','Jurado de la Inter con {k} de {c}. Ya sabemos quién gana']}
};
export function jdTw(set, c){ const d=twDia(c); const T=TW_JD[set]; return pick(T[d]||T.neu); }
/* ---- speakers del Internacional ---- */
export function intlSpkCands(s){ return [...new Set(s.activeKeys.flatMap(k=>spkList(s.leagues[k])))].filter(n=>spkBy(n)); }
export function intlSpkMax(s){ return Math.min(2, intlSpkCands(s).length); }
export function intlSpkAuto(s){ s.intl.speakers=intlSpkCands(s).sort((a,b)=>spkBy(b).cost-spkBy(a).cost).slice(0,intlSpkMax(s)); if(!s.intl.dj){ const dj=intlDjCands(s).sort((a,b)=>djBy(b).cost-djBy(a).cost)[0]; s.intl.dj=dj||null; } s.intl.spkDone=true; }
