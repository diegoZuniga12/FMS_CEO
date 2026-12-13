import { RB_INT, RB_NATS, rbOn, rbdef } from '../competiciones/red-bull.js'
import { UNDER2_DEFS, UNDER_DEFS, udef } from '../competiciones/under.js'
import { INTL, LEAGUES, WS, ldef } from '../datos/constantes.js'
import { fby, fname, state } from '../nucleo/estado.js'

export function titlesOf(id){
  const t=[];
  state.seasons.forEach(s=>{
    if(s.phase==='pre') return;
    s.activeKeys.forEach(k=>{ const L=s.leagues[k]; if(L.finished && L.finalStandings[0]===id) t.push(`${ldef(k).name} ${s.year}`); });
    if(s.intl.champion===id) t.push(`${INTL.name} ${s.year}`);
    if(rbOn(s)){ s.rb.events.forEach(e=>{ if(e.champion===id) t.push(`${rbdef(e.key).name} ${s.year}`); }); if(s.rb.inter.champion===id) t.push(`${RB_INT.name} ${s.year}`); }
    (s.under||[]).forEach(e=>{ if(e.champion===id) t.push(`${udef(e.key).name} ${s.year}`); });
  });
  return t;
}
/* =========================================================================
   PALMARÉS: todas las competiciones y sus campeones (ranking de títulos)
========================================================================= */
export function palmaresComps(){
  const L=LEAGUES.map(d=>({key:d.key, name:d.name, kind:'fms'}));
  return [...L, {key:WS.key, name:WS.name, kind:'fms'}, {key:INTL.key, name:INTL.name, kind:'intl'}, {key:'fms_under', name:'FMS Under', kind:'fu'},
    ...RB_NATS.map(d=>({key:d.key, name:d.name, kind:'rb'})), {key:RB_INT.key, name:RB_INT.name, kind:'rbi'},
    ...UNDER_DEFS.map(d=>({key:d.key, name:d.name, kind:'under'})), ...UNDER2_DEFS.map(d=>({key:d.key, name:d.name, kind:'under'}))];
}
export function compChampions(c){
  const out=[];
  state.seasons.forEach(s=>{ if(s.phase==='pre') return; let id=null;
    if(c.kind==='fms'){ const L=s.leagues&&s.leagues[c.key]; if(L && (s.activeKeys||[]).includes(c.key) && L.finished) id=(L.finalStandings||[])[0]; }
    else if(c.kind==='intl'){ id=s.intl && s.intl.champion; }
    else if(c.kind==='rb'){ if(rbOn(s)){ const e=s.rb.events.find(x=>x.key===c.key); if(e && e.played) id=e.champion; } }
    else if(c.kind==='rbi'){ if(rbOn(s)) id=s.rb.inter.champion; }
    else if(c.kind==='under'){ const e=(s.under||[]).find(x=>x.key===c.key && x.champion); if(e) id=e.champion; }
    else if(c.kind==='fu'){ Object.keys(s.leagues||{}).forEach(k=>{ const fu=s.leagues[k].fu; if(fu && fu.played && fu.champion && fby(fu.champion)) out.push({id:fu.champion, year:s.year, lk:k}); }); return; }
    if(id && fby(id)) out.push({id, year:s.year}); });
  return out; }
const porNombre=(a,b)=>fname(a.id).localeCompare(fname(b.id),'es');
// puesto de cada uno en una lista ya ordenada: los empatados comparten puesto (1, 1, 3…)
function conPuestos(lista, valor){ return lista.map(r=>({...r, pos:1+lista.findIndex(x=>valor(x)===valor(r))})); }
// quién ha ganado más veces una competición; a igualdad, el título más reciente
export function rankingTitulos(c){
  const porId=Map.groupBy(compChampions(c), x=>x.id);
  const filas=[...porId].map(([id, xs])=>({id, years:xs.map(x=>x.year).sort((a,b)=>a-b)}));
  return conPuestos(filas.sort((a,b)=>b.years.length-a.years.length || b.years.at(-1)-a.years.at(-1) || porNombre(a,b)), r=>r.years.length);
}
/* ---------- ranking histórico de MVPs de jornada (todas tus ligas, desde la primera temporada) ---------- */
export function allMVPs(){ const out=[]; state.seasons.forEach(s=>{ Object.keys(s.leagues||{}).forEach(k=>{ if(!(s.activeKeys||[]).includes(k)) return; const L=s.leagues[k];
    (L.mvps||[]).forEach((m,j)=>{ if(m && m.id && fby(m.id)) out.push({id:m.id, pts:m.pts||0, key:k, year:s.year, j}); }); }); }); return out; }
export function mvpCountOf(id){ return allMVPs().filter(m=>m.id===id).length; }

// cuántos MVPs lleva cada uno, con sus puntos, su mejor jornada y en qué ligas
export function rankingMvps(lista){
  const porId=Map.groupBy(lista, m=>m.id);
  const filas=[...porId].map(([id, ms])=>({id, n:ms.length, pts:ms.reduce((a,m)=>a+m.pts,0), best:ms.reduce((a,m)=>m.pts>a.pts?m:a),
    keys:ms.reduce((a,m)=>({...a, [m.key]:(a[m.key]||0)+1}), {})}));
  return conPuestos(filas.sort((a,b)=>b.n-a.n || b.pts-a.pts || porNombre(a,b)), r=>r.n);
}
