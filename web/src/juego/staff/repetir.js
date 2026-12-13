import { cur, state } from '../nucleo/estado.js'
import { pantalla } from '../nucleo/puente.js'
import { setDJ } from './djs.js'
import { setSpeaker, spkList } from './hosts.js'
import { jdList, setJudge } from './jurados.js'

// pone en cada liga el mismo host, DJ y jurado que la temporada pasada (si están libres y te llega el dinero)
export function repeatStaff(){ const s=cur(); if(s.phase!=='pre') return; const prev=state.seasons[state.seasons.length-2]; if(!prev){ pantalla.toast('No hay temporada anterior.'); return; }
  const T0=pantalla.toast; const fails=[]; pantalla.toast=m=>fails.push(m); let n=0;
  try{ s.activeKeys.forEach(k=>{ const L=s.leagues[k], P=prev.leagues&&prev.leagues[k]; if(!L || !P) return;
      spkList(P).forEach(name=>{ if(!spkList(L).includes(name)){ setSpeaker(k,name); if(spkList(L).includes(name)) n++; } });
      if(P.dj && L.dj!==P.dj){ setDJ(k,P.dj); if(L.dj===P.dj) n++; }
      (P.judges||[]).forEach(name=>{ if(!jdList(s,k).includes(name) && jdList(s,k).length<5){ setJudge(k,name); if(jdList(s,k).includes(name)) n++; } }); }); }
  finally{ pantalla.toast=T0; }
  pantalla.render(); pantalla.toast(n ? `Staff de la temporada pasada repetido (${n} puestos).${fails.length?' Alguno no se pudo: '+fails[0]:''}` : (fails[0]||'Ya tienes el mismo staff que la temporada pasada.')); }
