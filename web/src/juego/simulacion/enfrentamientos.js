import { shuffle } from './ligas.js'

/* =========================================================================
   ENFRENTAMIENTOS: comprobar que una elección manual deja un calendario válido
   (cada pareja se enfrenta una sola vez en las 9 jornadas)
========================================================================= */
export function pairKey(a,b){ return a<b ? a+'|'+b : b+'|'+a; }
export function playedPairsOf(L){ const s=new Set(); L.rounds.slice(0,L.played).forEach(r=>r.forEach(m=>s.add(pairKey(m.a,m.b)))); return s; }
// Devuelve las rondas que faltan (la primera incluye las parejas fijadas) o null si no hay forma de cuadrarlas.
export function solveRounds(players, used, fixed, nRounds){
  const n=players.length; const idx={}; players.forEach((p,i)=>idx[p]=i);
  for(let attempt=0; attempt<6; attempt++){
    const avail=players.map(()=>new Set());
    for(let i=0;i<n;i++) for(let j=i+1;j<n;j++) if(!used.has(pairKey(players[i],players[j]))){ avail[i].add(j); avail[j].add(i); }
    const rounds=[]; let nodes=0; const budget=30000;
    let ok=true; const matched0=new Array(n).fill(false); const pairs0=[];
    for(const [a,b] of fixed){
      const i=idx[a], j=idx[b];
      if(i==null||j==null||matched0[i]||matched0[j]||!avail[i].has(j)){ return null; }
      matched0[i]=matched0[j]=true; avail[i].delete(j); avail[j].delete(i); pairs0.push([i,j]);
    }
    const matchRound=(matched,pairs,cb)=>{
      if(++nodes>budget) return false;
      let v=-1; for(let i=0;i<n;i++) if(!matched[i]){ v=i; break; }
      if(v<0) return cb(pairs);
      const opts=shuffle([...avail[v]].filter(u=>!matched[u]));
      for(const u of opts){
        matched[v]=matched[u]=true; avail[v].delete(u); avail[u].delete(v); pairs.push([v,u]);
        if(matchRound(matched,pairs,cb)) return true;
        pairs.pop(); avail[v].add(u); avail[u].add(v); matched[v]=matched[u]=false;
      }
      return false;
    };
    const build=(r)=>{
      if(r===nRounds) return true;
      const matched = r===0 ? matched0 : new Array(n).fill(false);
      const pairs = r===0 ? pairs0 : [];
      return matchRound(matched, pairs, p=>{ rounds[r]=p.slice(); if(build(r+1)) return true; return false; });
    };
    if(build(0)) return rounds.map(r=>r.map(([i,j])=>[players[i],players[j]]));
    if(nodes<=budget) return null; // búsqueda completa sin solución: imposible de verdad
  }
  return null;
}
export function nextRoundEditable(L){ return !L.finished && L.rounds.length && !L.confirmed[L.played]; }
