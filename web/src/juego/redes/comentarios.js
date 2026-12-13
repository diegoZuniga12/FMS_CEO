import { isWS, natKeys } from '../datos/constantes.js'
import { rint } from '../datos/generador-freestylers.js'
import { LU_DAYS } from '../datos/textos/twiteros.js'
import { uqPush } from '../eventos/unicos.js'
import { cur, fby, state } from '../nucleo/estado.js'
import { isSpeakerId } from '../staff/hosts.js'

/* ---- no renovado: quedó 5º o mejor en una nacional y esta temporada no está en ninguna (la WS no cuenta) ---- */
export function uqSnubs(s){
  const o=state.seasons[state.seasons.length-2]; if(!o) return;
  const signed=new Set(natKeys(s).flatMap(k=>s.leagues[k].competitors));
  const seen=new Set();
  (o.activeKeys||[]).filter(k=>!isWS(k)).forEach(pk=>{ const L0=o.leagues[pk]; if(!L0 || !L0.finished) return;
    (L0.finalStandings||[]).slice(0,5).forEach((id,i)=>{ const f=fby(id); if(!f || seen.has(id) || signed.has(id) || isSpeakerId(s,id)) return; seen.add(id);
      if(Math.random()>=0.25) return;
      const key = natKeys(s).includes(pk) ? pk : natKeys(s)[0]; if(!key) return; const L=s.leagues[key];
      const nd=L.dates.slice().sort((a,b)=>a-b)[0]; const lu = nd!=null ? nd-LU_DAYS : 5;
      uqPush(s, {day:Math.max(0, lu-rint(2,4)), type:'snub', key, prev:pk, pos:i+1, fid:id}); }); });
}
// la comunidad no lo quiere: fracasó en esta liga el año pasado o en Twitter le odian mucho más de lo que le quieren
export function commDislike(f){ const s=cur(); if(!f) return false;
  return !!(f.trf && Object.values(f.trf).some(t=>t.res<0 && t.y===s.year-1)); }   // solo lo que ha pasado en esta partida (antes contaba Twitter y salía en partidas nuevas)
