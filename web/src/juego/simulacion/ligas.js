import { JORNADAS, LEAGUES, WS_JORNADAS, isWS } from '../datos/constantes.js'
import { cur, fby, uid } from '../nucleo/estado.js'
import { battlePTB } from './batallas-fms.js'
import { pairKey } from './enfrentamientos.js'

// formato World Series (5 jornadas, 2 batallas por competidor + extraplayers): la WS siempre; las nacionales si la temporada lo elige (desde 4★)
export function isWSF(k, s){ if(isWS(k)) return true; s=s||(typeof cur==='function'?cur():null); return !!(s && s.format==='ws' && LEAGUES.some(l=>l.key===k)); }
export function natWSF(k){ return !isWS(k) && isWSF(k); }
export function isF11(k, s){ if(isWS(k)) return false; s=s||(typeof cur==='function'?cur():null); return !!(s && s.format==='f11' && LEAGUES.some(l=>l.key===k)); }
export function nJ(k){ return isWSF(k) ? WS_JORNADAS : (isF11(k) ? 11 : JORNADAS); }
export function lgSize(k, s){ return isF11(k, s) ? 12 : 10; }   // competidores por liga (12 en el formato de 11 jornadas)
/* =========================================================================
   LIGAS: round robin y clasificación
========================================================================= */
export function shuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
export function buildRoundRobin(ids){
  let list=ids.slice(); if(list.length%2) list.push(null);
  const total=list.length, half=total/2, rounds=[];
  for(let r=0;r<total-1;r++){
    const rm=[];
    for(let i=0;i<half;i++){ const a=list[i], b=list[total-1-i]; if(a!=null && b!=null) rm.push({id:uid('m'), a, b, result:null}); }
    rounds.push(rm);
    const fixed=list[0], rest=list.slice(1); rest.unshift(rest.pop()); list=[fixed,...rest];
  }
  return rounds;
}
export function computeStandings(L){
  const t={}; L.competitors.forEach(id=> t[id]={id, pts:0, pj:0, v:0, vr:0, dr:0, d:0, ptb:0});
  const S=id=>{ let g=0; while(L.subs && L.subs[id] && g++<10) id=L.subs[id]; return id; };   // sustitutos a mitad de temporada: heredan los puntos
  L.rounds.flat().forEach(m=>{
    if(!m.result) return; const w=t[S(m.result.winner)], l=t[S(m.result.loser)]; if(!w && !l) return;
    if(w) w.pj++; if(l) l.pj++;
    { const p=battlePTB(m); if(p){ if(t[S(m.a)]) t[S(m.a)].ptb+=p[0]; if(t[S(m.b)]) t[S(m.b)].ptb+=p[1]; } }
    if(m.result.tiebreak){ if(w){ w.vr++; w.pts+=2; } if(l){ l.dr++; l.pts+=1; } } else { if(w){ w.v++; w.pts+=3; } if(l) l.d++; }
  });
  // desempate a puntos: entre dos, el enfrentamiento directo; si no se han enfrentado o empatan tres o más, el PTB acumulado.
  // Después: más victorias directas, menos derrotas, más nivel y, por último, el nombre (nunca queda nada al azar)
  const h2h={}; L.rounds.flat().forEach(m=>{ if(m.result) h2h[pairKey(S(m.a),S(m.b))]=S(m.result.winner); });
  const rows=Object.values(t); rows.forEach(r=>r.ptb=Math.round(r.ptb*2)/2); const grp={}; rows.forEach(r=>grp[r.pts]=(grp[r.pts]||0)+1);
  return rows.sort((a,b)=>{ if(b.pts!==a.pts) return b.pts-a.pts;
    if(grp[a.pts]===2){ const w=h2h[pairKey(a.id,b.id)]; if(w===a.id) return -1; if(w===b.id) return 1; }
    if(b.ptb!==a.ptb) return b.ptb-a.ptb; if(b.v!==a.v) return b.v-a.v; if(a.d!==b.d) return a.d-b.d;
    const fa=fby(a.id)||{}, fb=fby(b.id)||{}; if((fb.nivel||0)!==(fa.nivel||0)) return (fb.nivel||0)-(fa.nivel||0);
    return String(fa.name||a.id).localeCompare(String(fb.name||b.id),'es') || String(a.id).localeCompare(String(b.id)); });
}
export function intlSlotsPerLeague(n){ return n===4?4:(n===5?3:(n===6?2:0)); }
