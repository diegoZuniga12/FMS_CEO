import { ldef, natKeys } from '../datos/constantes.js'
import { clamp, pick } from '../datos/generador-freestylers.js'
import { exhibCost } from './exhibiciones.js'
import { uqPush } from './unicos.js'
import { cur, fby, fname, state, uid } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { isSandbox } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { pairKey, playedPairsOf, solveRounds } from '../simulacion/enfrentamientos.js'
import { isWSF, nJ } from '../simulacion/ligas.js'
import { addHype, addLog } from '../simulacion/simulacion.js'

/* =========================================================================
   EL GALLINERO (programa de Quesada): dos competidores tuyos se insultan en directo y la comunidad quiere verles batallar
========================================================================= */
export var GALL_P=0.05;
export function gallineroCheck(s, L, d){ if(Math.random()>=GALL_P) return; if((s.uq||[]).filter(x=>x.type==='gall').length>=2) return;
  const pool=natKeys(s).flatMap(k=>s.leagues[k].finished?[]:s.leagues[k].competitors.map(id=>({id,k}))); if(pool.length<2) return;
  const A=pick(pool); const B=pick(pool.filter(x=>x.id!==A.id)); if(!B) return;
  if((s.uq||[]).some(x=>x.type==='gall' && !x.done)) return;
  uqPush(s, {day:d+1, type:'gall', key:A.k, fid:A.id, rival:B.id, kb:B.k}); }
export function gallPlan(s, ev){ const A=ev.fid, B=ev.rival;
  if(ev.key===ev.kb && !isWSF(ev.key)){ const L=s.leagues[ev.key]; if(L.finished) return null;
    const faced=playedPairsOf(L).has(pairKey(A,B)); if(faced) return {kind:'faced', key:ev.key};
    const ok=!!solveRounds(L.competitors, playedPairsOf(L), [[A,B]], nJ(L.key)-L.played); return ok ? {kind:'liga', key:ev.key, j:L.played} : {kind:'faced', key:ev.key}; }
  const ks=natKeys(s).filter(k=>{ const L=s.leagues[k]; return !L.finished && L.dates[L.played]!=null && !(L.exhib && L.exhib[L.played]) && !L.confirmed[L.played]; });
  if(!ks.length) return null;
  const free=ks.filter(k=>!s.leagues[k].competitors.includes(A) && !s.leagues[k].competitors.includes(B)); const pool=free.length?free:ks;
  const k=pool.sort((x,y)=>s.leagues[x].dates[s.leagues[x].played]-s.leagues[y].dates[s.leagues[y].played])[0];
  return {kind:'ex', key:k, j:s.leagues[k].played, cost:exhibCost(fby(A),k)+exhibCost(fby(B),k)}; }
export function uqGallinero(id, go, silent){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(!ev || ev.done) return; const A=ev.fid, B=ev.rival; const P=gallPlan(s, ev); let msg;
  if(go && P && P.kind==='liga'){ const L=s.leagues[P.key]; L.gall={a:A, b:B, j:P.j};
    if(!L.manual){ const sol=solveRounds(L.competitors, playedPairsOf(L), [[A,B]], nJ(L.key)-L.played); if(sol) L.rounds=L.rounds.slice(0,L.played).concat(sol.map(r=>r.map(([a,b])=>({id:uid('m'), a, b, result:null})))); }
    delete state.ui['draft_'+P.key]; msg=`🐓 ${fname(A)} y ${fname(B)} se verán las caras en la J${P.j+1} de ${ldef(P.key).name}.`; addHype(A,4); addHype(B,4); }
  else if(go && P && P.kind==='ex'){ const L=s.leagues[P.key]; if(!isSandbox() && state.company.money<P.cost){ pantalla.toast(`No te llega: la exhibición cuesta ${money(P.cost)}.`); return; }
    if(!L.exhib) L.exhib={}; L.exhib[P.j]={a:A, b:B, cost:P.cost, gall:true}; state.company.money-=P.cost; s.fin.salaries+=P.cost;
    msg=`🐓 Exhibición de El Gallinero: ${fname(A)} vs ${fname(B)} en la J${P.j+1} de ${ldef(P.key).name}.`; addHype(A,4); addHype(B,4); }
  else if(go && P && P.kind==='faced'){ msg=`🐓 ${fname(A)} y ${fname(B)} ya se han enfrentado esta temporada: la comunidad se queda con las ganas.`; }
  else { msg=`🐓 Ignoras la polémica de El Gallinero entre ${fname(A)} y ${fname(B)}. La comunidad se queja.`; [ev.key, ev.kb].forEach(k=>{ const L=s.leagues[k]; if(L) L.hype=clamp(L.hype-4,5,100); }); }
  addLog(s, ev.day, msg, go?'gold':'bad'); ev.done=true; ev.res=msg;
  if(!silent){ pantalla.closeModal(); pantalla.liberarFondo(); pantalla.render(); pantalla.toast(msg); } }
export var TW_CHHATE={
  es:['{n} {cw}… menuda liga más floja este año','Que gane {n} dice mucho del nivel de {liga}','{n} campeón con jueces a favor toda la temporada. Ya está, lo he dicho','Otra temporada tirada. Enhorabuena a {n}, supongo','{n} campeón y yo sin entender nada','El título de {n} tiene más asterisco que mérito','Ni un minuto suyo me ha gustado en toda la temporada y ahí está {n}, campeón'],
  la:['{n} {cw}… qué liga más floja este año','Que gane {n} dice mucho del nivel de {liga}','{n} campeón con los jueces a favor toda la temporada. Ya está, lo dije','Otra temporada tirada. Felicitaciones a {n}, supongo','{n} campeón y yo sin entender nada','El título de {n} tiene más asterisco que mérito','No me gustó ni un minuto suyo en toda la temporada y ahí está {n}, campeón']
};
export var TW_CHOUT={
  es:{ rb:['¿El campeón del mundo de Red Bull fuera de {liga}? ¿Dónde está {n}?','Tenéis al campeón internacional de Red Bull ({n}) y no lo metéis en {liga}. Increíble','{liga} sin {n}, el actual campeón de la Red Bull Internacional. Vergüenza','Explicadme cómo se deja fuera a {n} siendo campeón del mundo'],
       rbFan:['NO HAN METIDO A {n} EN {liga}. El campeón del mundo. No me lo creo 😡','{n} campeón de Red Bull Internacional y fuera de {liga}. Me borro la liga','Dejar fuera a {n} es de no tener ni idea. Ni un minuto más de {liga} para mí','Sin {n} no hay {liga}. Así de claro'],
       liga:['¿El campeón de la temporada pasada fuera de {liga}? ¿Qué ha pasado con {n}?','{liga} sin {n}, el vigente campeón. No tiene sentido','Dejar fuera al campeón ({n}) es para hacérselo mirar'],
       ligaFan:['Mi {n} gana {liga} y al año siguiente fuera. INDIGNANTE 😡','¿Dónde está {n}? ¡Es el campeón! Esto es una vergüenza','Sin {n} este año no veo {liga}. Ni una jornada'] },
  la:{ rb:['¿El campeón del mundo de Red Bull fuera de {liga}? ¿Dónde está {n}?','Tienen al campeón internacional de Red Bull ({n}) y no lo meten en {liga}. Increíble','{liga} sin {n}, el actual campeón de la Red Bull Internacional. Una vergüenza','Explíquenme cómo dejan afuera a {n} siendo campeón del mundo'],
       rbFan:['NO METIERON A {n} EN {liga}. El campeón del mundo. No lo puedo creer 😡','{n} campeón de la Red Bull Internacional y afuera de {liga}. Me borro','Dejar afuera a {n} es no tener idea. Ni un minuto más de {liga} para mí','Sin {n} no hay {liga}. Así de simple'],
       liga:['¿El campeón de la temporada pasada afuera de {liga}? ¿Qué pasó con {n}?','{liga} sin {n}, el vigente campeón. No tiene sentido','Dejar afuera al campeón ({n}) es para hacérselo ver'],
       ligaFan:['Mi {n} gana {liga} y al año siguiente afuera. INDIGNANTE 😡','¿Dónde está {n}? ¡Es el campeón! Una vergüenza','Sin {n} este año no miro {liga}. Ni una fecha'] }
};
