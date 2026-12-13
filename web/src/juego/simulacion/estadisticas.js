import { fuDef, poList } from '../competiciones/ascenso.js'
import { rbOn } from '../competiciones/red-bull.js'
import { INTL, LOGOS, ldef } from '../datos/constantes.js'
import { fby, state } from '../nucleo/estado.js'
import { palmaresComps } from './titulos.js'

/* ---------- top 10 de visitas de la temporada ---------- */
export function seasonTopBattles(s, n){
  const out=[]; const KO=['Octavos','Cuartos','Semifinal','Final'];
  const push=(m, logo, comp)=>{ if(m && m.result && m.views) out.push({m, logo, comp}); };
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; (L.rounds||[]).forEach((r,ri)=> r.forEach(m=>push(m, LOGOS[k], `${ldef(k).name} · J${ri+1}`))); });
  if(s.intl && s.intl.bracket){ s.intl.bracket.rounds.forEach((r,ri)=>r.forEach(m=>push(m, LOGOS.fms_internacional, `${INTL.name} · ${KO[ri]}`))); push(s.intl.bracket.third, LOGOS.fms_internacional, `${INTL.name} · 3er puesto`); }
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; [...Object.entries(L.exhib||{}), ...Object.entries(L.fexhib||{})].forEach(([j,x])=>{ if(x && x.m) push(x.m, LOGOS[k], `${ldef(k).name} · Exhibición J${+j+1}`); }); });   // el resumen es de las FMS: sin Red Bull
  return out.sort((a,b)=>b.m.views-a.m.views).slice(0,n||10);
}
export function seasonTopFreestylers(s, n){
  const T={}; const add=(m,k)=>{ if(!m||!m.result||!m.views) return; [m.a,m.b].forEach(id=>{ if(!id) return; (T[id]=T[id]||{id, views:0, n:0, keys:[]}); T[id].views+=m.views; T[id].n++; if(k && !T[id].keys.includes(k)) T[id].keys.push(k); }); };
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; (L.rounds||[]).flat().forEach(m=>add(m,k)); Object.values(L.exhib||{}).forEach(x=>add(x.m,k)); Object.values(L.fexhib||{}).forEach(x=>add(x.m,k)); });
  if(s.intl && s.intl.bracket){ s.intl.bracket.rounds.flat().forEach(m=>add(m,INTL.key)); add(s.intl.bracket.third,INTL.key); }
  const ord=[...s.activeKeys, INTL.key]; Object.values(T).forEach(t=>t.keys.sort((a,b)=>ord.indexOf(a)-ord.indexOf(b)));
  return Object.values(T).sort((a,b)=>b.views-a.views).slice(0,n||10);
}
// por competición: las FMS con sus exhibiciones y «Vida o muerte», las FMS Under y el Internacional
export function seasonFMSViews(s){
  const out=[]; const suma=(key, name, batallas)=>{ const vistas=batallas.filter(m=>m && m.result && m.views); out.push({key, name, views:vistas.reduce((a,m)=>a+m.views,0), n:vistas.length}); };
  s.activeKeys.forEach(k=>{ const L=s.leagues[k];
    suma(k, ldef(k).name, [...(L.rounds||[]).flat(), ...[...Object.values(L.exhib||{}), ...Object.values(L.fexhib||{}), ...poList(L)].map(x=>x&&x.m)]);
    if(L.fu && L.fu.played && L.fu.bracket) suma('fu_'+k, fuDef(k).name, L.fu.bracket.rounds.flat()); });
  if(s.intl && s.intl.bracket) suma(INTL.key, INTL.name, [...s.intl.bracket.rounds.flat(), s.intl.bracket.third]);
  return out.sort((a,b)=>b.views-a.views); }
export function seasonAllFreestylerViews(s){
  const T={}; const ids=new Set(); const ok=m=>m && m.result && m.views;
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; (L.competitors||[]).forEach(id=>ids.add(id)); (L.rounds||[]).flat().forEach(m=>{ if(m && m.ep){ ids.add(m.a); ids.add(m.b); } });
    [...Object.values(L.exhib||{}), ...Object.values(L.fexhib||{})].forEach(x=>{ if(x){ if(x.a) ids.add(x.a); if(x.b) ids.add(x.b); } }); poList(L).forEach(P=>{ if(P.m){ ids.add(P.m.a); ids.add(P.m.b); } }); });
  const add=(m,k)=>{ if(!ok(m)) return; [m.a,m.b].forEach(id=>{ if(!id || !ids.has(id)) return; const t=(T[id]=T[id]||{id, views:0, n:0, keys:[]}); t.views+=m.views; t.n++; if(k && !t.keys.includes(k)) t.keys.push(k); }); };
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; (L.rounds||[]).flat().forEach(m=>add(m,k)); Object.values(L.exhib||{}).forEach(x=>add(x&&x.m,k)); Object.values(L.fexhib||{}).forEach(x=>add(x&&x.m,k)); poList(L).forEach(P=>add(P.m,k));
    if(L.fu && L.fu.bracket) L.fu.bracket.rounds.flat().forEach(m=>add(m,'fu_'+k)); });
  if(s.intl && s.intl.bracket){ [...s.intl.bracket.rounds.flat(), s.intl.bracket.third].forEach(m=>add(m,INTL.key)); }
  ids.forEach(id=>{ if(id && fby(id) && !T[id]) T[id]={id, views:0, n:0, keys:[]}; });
  return Object.values(T).sort((a,b)=>b.views-a.views || fby(b.id).fama-fby(a.id).fama); }
/* ---------- resumen / historial: campeones de cada competición y ascenso de la temporada ---------- */
export function seasonChampList(s){ const out=[];
  palmaresComps().forEach(c=>{ let id=null, extra='';
    if(c.kind==='fms'){ const L=s.leagues&&s.leagues[c.key]; if(L && (s.activeKeys||[]).includes(c.key) && L.finished) id=(L.finalStandings||[])[0]; }
    else if(c.kind==='intl'){ id=s.intl && s.intl.champion; }
    else if(c.kind==='rb'){ if(rbOn(s)){ const e=s.rb.events.find(x=>x.key===c.key); if(e && e.played) id=e.champion; } }
    else if(c.kind==='rbi'){ if(rbOn(s)) id=s.rb.inter.champion; }
    else if(c.kind==='under'){ const e=(s.under||[]).find(x=>x.key===c.key && x.champion); if(e) id=e.champion; }
    else if(c.kind==='fu'){ Object.keys(s.leagues||{}).forEach(k=>{ const fu=s.leagues[k].fu; if(fu && fu.played && fu.champion && fby(fu.champion)) out.push({c, id:fu.champion, name:fuDef(k).name}); }); return; }
    if(id && fby(id)) out.push({c, id, name:c.name}); });
  return out; }
// actual campeón de la Red Bull Internacional (la última que se ha jugado)
export function rbIntChampId(){ for(let i=state.seasons.length-1;i>=0;i--){ const o=state.seasons[i]; if(rbOn(o) && o.rb.inter && o.rb.inter.played && o.rb.inter.champion) return o.rb.inter.champion; } return null; }
