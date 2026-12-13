import { cur, fname, state, uid } from '../nucleo/estado.js'
import { pantalla } from '../nucleo/puente.js'
import { pairKey, playedPairsOf, solveRounds } from './enfrentamientos.js'
import { nJ } from './ligas.js'

export function setManual(key, v){
  const L=cur().leagues[key]; L.manual=v;
  if(!v){ delete state.ui['draft_'+key]; }
  pantalla.toast(v? 'Antes de cada jornada de esta liga tendrás que elegir los cruces.' : 'Los cruces de esta liga se sortean solos.');
  pantalla.render();
}
export function draftOf(key){
  const L=cur().leagues[key]; const k='draft_'+key;
  let d=state.ui[k];
  if(!d || d.round!==L.played){ d=state.ui[k]={round:L.played, pairs:(()=>{ const fx=(L.tiago && L.tiago.j===L.played) ? [L.tiago.a,L.tiago.b] : ((L.gall && L.gall.j===L.played) ? [L.gall.a,L.gall.b] : null); return (fx && fx.every(id=>L.competitors.includes(id)) && solveRounds(L.competitors, playedPairsOf(L), [fx], nJ(key)-L.played)) ? [fx] : []; })(), sel:null}; }
  return d;
}
// caché de "este cruce no cuadra con el resto de la jornada" (para no recalcular en cada render)
export var PAIR_NOFIT={};
export function pairNoFit(key, fn, sig){ const s=cur(); const k=key+'|'+(s?s.year+'_'+(s.leagues[key]||{}).played:'')+'|'+JSON.stringify(sig); if(!(k in PAIR_NOFIT)){ if(Object.keys(PAIR_NOFIT).length>3000) PAIR_NOFIT={}; try{ PAIR_NOFIT[k]=!!fn(); }catch(e){ PAIR_NOFIT[k]=false; } } return PAIR_NOFIT[k]; }
export function tapPair(key,id){
  const L=cur().leagues[key]; const d=draftOf(key);
  if(d.sel==null){ d.sel=id; pantalla.render(); return; }
  if(d.sel===id){ d.sel=null; pantalla.render(); return; }
  const a=d.sel, b=id;
  if(playedPairsOf(L).has(pairKey(a,b))){ pantalla.toast(`${fname(a)} y ${fname(b)} ya se enfrentaron esta temporada.`); return; }
  const fixed=[...d.pairs,[a,b]];
  const ok=solveRounds(L.competitors, playedPairsOf(L), fixed, nJ(key)-L.played);
  if(!ok){ pantalla.toast(`Con ${fname(a)} vs ${fname(b)} los cruces de las jornadas que quedan ya no cuadran. Prueba otro.`); return; }
  d.pairs.push([a,b]); d.sel=null; pantalla.render();
}
export function removePair(key,i){ const d=draftOf(key); d.pairs.splice(i,1); d.sel=null; pantalla.render(); }
export function clearPairs(key){ const d=draftOf(key); d.pairs=[]; d.sel=null; pantalla.render(); }
export function autoFillPairs(key){
  const L=cur().leagues[key]; const d=draftOf(key);
  const sol=solveRounds(L.competitors, playedPairsOf(L), d.pairs, nJ(key)-L.played);
  if(!sol){ pantalla.toast('No hay forma de completar con esos cruces. Deshaz alguno.'); return; }
  d.pairs=sol[0]; d.sel=null; pantalla.render();
}
export function confirmRound(key){
  const L=cur().leagues[key]; const d=draftOf(key);
  if(d.pairs.length!==L.competitors.length/2) return;
  const sol=solveRounds(L.competitors, playedPairsOf(L), d.pairs, nJ(key)-L.played);
  if(!sol){ pantalla.toast('Esos cruces no dejan un calendario válido.'); return; }
  const rest=sol.map(r=>r.map(([a,b])=>({id:uid('m'), a, b, result:null})));
  L.rounds = L.rounds.slice(0,L.played).concat(rest);
  L.confirmed[L.played]=true;
  delete state.ui['draft_'+key];
  state.ui['jnav_'+key]=L.played;
  pantalla.toast(`Cruces de la J${L.played+1} confirmados. Ya puedes seguir avanzando.`);
  pantalla.render();
}
export function unconfirmRound(key){
  const L=cur().leagues[key];
  delete L.confirmed[L.played];
  state.ui['draft_'+key]={round:L.played, pairs:L.rounds[L.played].map(m=>[m.a,m.b]), sel:null};
  pantalla.render();
}
