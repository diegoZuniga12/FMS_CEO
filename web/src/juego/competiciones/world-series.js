import { poActive } from './ascenso.js'
import { SEDES } from './red-bull.js'
import { WS, WS_JORNADAS, isWS } from '../datos/constantes.js'
import { contractCostBase } from '../economia/contratos.js'
import { fxVal } from '../economia/patrocinadores.js'
import { isJudgeOf } from '../eventos/exhibiciones.js'
import { UQ_REFUSE, epRefuses, exOfferActive, exOfferRestore, exOfferUse, refuseMsg } from '../eventos/unicos.js'
import { cur, fby, fname, state, uid } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { pantalla } from '../nucleo/puente.js'
import { pairKey } from '../simulacion/enfrentamientos.js'
import { shuffle } from '../simulacion/ligas.js'
import { isSpeakerId } from '../staff/hosts.js'

/* =========================================================================
   FMS WORLD SERIES: 5 jornadas, 2 batallas por competidor y jornada, extraplayers
========================================================================= */
export function wsMatch(P, need, used, pairs, guard){
  if(guard.n++>4000) return null;
  const open=P.filter(x=>need[x]>0); if(!open.length) return pairs.slice();
  let best=null, bestOpts=null;
  for(const x of open){ const opts=open.filter(y=>y!==x && !used.has(pairKey(x,y))); if(opts.length<need[x]) return null; if(!best || opts.length<bestOpts.length){ best=x; bestOpts=opts; } }
  for(const y of shuffle(bestOpts)){
    need[best]--; need[y]--; used.add(pairKey(best,y)); pairs.push([best,y]);
    const r=wsMatch(P, need, used, pairs, guard); if(r) return r;
    pairs.pop(); used.delete(pairKey(best,y)); need[best]++; need[y]++;
  }
  return null;
}
export function wsRound(P, used, epDone, fp, fe){
  for(let t=0;t<30;t++){
    const cand=shuffle(P.filter(x=>!epDone.has(x) && !fe.includes(x)));
    const eps=[...fe, ...cand].slice(0,2); if(eps.length<2) return null;
    const need={}; P.forEach(x=>need[x]= eps.includes(x)?1:2);
    let ok=true; const pairs=[]; const lu=new Set(used);
    for(const [a,b] of fp){ if(lu.has(pairKey(a,b))||need[a]<=0||need[b]<=0){ ok=false; break; } need[a]--; need[b]--; lu.add(pairKey(a,b)); pairs.push([a,b]); }
    if(!ok){ if(fe.length>=2) return null; continue; }
    const res=wsMatch(P, need, lu, pairs, {n:0});
    if(res) return {pairs:res, eps};
    if(fe.length>=2 && t>6) return null;
  }
  return null;
}
export function wsSolve(P, used, epDone, fp, fe, n){
  for(let attempt=0; attempt<80; attempt++){
    const u=new Set(used), e=new Set(epDone), out=[]; let ok=true;
    for(let k=0;k<n;k++){ const r=wsRound(P, u, e, k===0?fp:[], k===0?fe:[]); if(!r){ ok=false; break; }
      r.pairs.forEach(([a,b])=>u.add(pairKey(a,b))); r.eps.forEach(x=>e.add(x)); out.push(r); }
    if(ok) return out;
  }
  return null;
}
export function wsState(L){ const used=new Set(), ep=new Set();
  L.rounds.slice(0,L.played).forEach(r=>r.forEach(m=>{ if(m.ep) ep.add(m.epFor||m.a); else used.add(pairKey(m.a,m.b)); })); return {used, ep}; }
export function wsRoundsFrom(sol){ return sol.map(r=>[...r.pairs.map(([a,b])=>({id:uid('m'), a, b, result:null})), ...r.eps.map(c=>({id:uid('m'), a:c, b:null, ep:true, result:null}))]); }
export function wsBuildRounds(L){ const sol=wsSolve(L.competitors, new Set(), new Set(), [], [], WS_JORNADAS); return wsRoundsFrom(sol||[]); }
export function wsEpFee(f, key){ key=key||WS.key; const y=cur()&&cur().year; const disc=(f && exOfferActive(f,y) && UQ_REFUSE[f.name]) ? (UQ_REFUSE[f.name].exDisc||0) : 0; return Math.max(100, Math.round(contractCostBase(f, key)*0.05*(1-disc)*(1-fxVal(key,'exfee'))/100)*100); }
export function wsDraft(key){ const L=cur().leagues[key]; const k='wsd_'+key; let d=state.ui[k];
  if(!d || d.round!==L.played) d=state.ui[k]={round:L.played, pairs:(L.tiago && L.tiago.j===L.played && wsFeasible(L,[[L.tiago.a,L.tiago.b]],[]))?[[L.tiago.a,L.tiago.b]]:[], eps:[{c:null,x:null},{c:null,x:null}], sel:null, slot:null, sede:null};
  if(L.played===0 && !isWS(key) && poActive(L)) d.eps[0]={c:L.po.a, x:L.po.b, po:true};   // Vida o muerte: extraplayer fijo de la J1
  return d; }
export function wsFeasible(L, pairs, epc){ const st=wsState(L); return !!wsSolve(L.competitors, st.used, st.ep, pairs, epc, WS_JORNADAS-L.played); }
export function wsNeed(L, d, id){ return 2 - d.pairs.filter(p=>p.includes(id)).length - d.eps.filter(e=>e.c===id).length; }
export function wsSede(key,c){ const d=wsDraft(key); d.sede = d.sede===c ? null : c; pantalla.render(); }
export function wsSlot(key,i){ const d=wsDraft(key); if(d.eps[i] && d.eps[i].po){ pantalla.toast('Este extraplayer es el Vida o muerte: viene fijado.'); return; } d.slot = d.slot===i ? null : i; d.sel=null; pantalla.render(); }
export function wsTap(key,id){ const L=cur().leagues[key]; const d=wsDraft(key); const st=wsState(L);
  if(d.slot!=null){ const e=d.eps[d.slot];
    if(st.ep.has(id)){ pantalla.toast(`${fname(id)} ya se enfrentó a un extraplayer esta temporada.`); return; }
    if(d.eps.some((x,i)=>i!==d.slot && x.c===id)){ pantalla.toast('Ese competidor ya está en el otro extraplayer.'); return; }
    const epc=d.eps.map((x,i)=>i===d.slot?id:x.c).filter(Boolean);
    if(!wsFeasible(L, d.pairs, epc)){ pantalla.toast(`Con ${fname(id)} contra un extraplayer el resto de jornadas ya no cuadra. Prueba otro.`); return; }
    e.c=id; pantalla.render(); return; }
  if(d.sel==null){ d.sel=id; pantalla.render(); return; } if(d.sel===id){ d.sel=null; pantalla.render(); return; }
  const a=d.sel, b=id;
  if(st.used.has(pairKey(a,b)) || d.pairs.some(p=>pairKey(p[0],p[1])===pairKey(a,b))){ pantalla.toast(`${fname(a)} y ${fname(b)} ya se han enfrentado.`); return; }
  const fp=[...d.pairs,[a,b]];
  if(!wsFeasible(L, fp, d.eps.map(x=>x.c).filter(Boolean))){ pantalla.toast(`Con ${fname(a)} vs ${fname(b)} las jornadas que quedan ya no cuadran. Prueba otro.`); return; }
  d.pairs.push([a,b]); d.sel=null; pantalla.render(); }
export function wsPickX(key,id){ const d=wsDraft(key); if(d.slot==null) return; const f=fby(id);
  if(epRefuses(cur(), f)){ pantalla.toast(refuseMsg(f,'ser extraplayer')); return; }   // los que rechazan la FMS también pueden rechazar ser extraplayer
  d.eps[d.slot].x=id; pantalla.render(); }
export function wsClearEp(key,i){ const d=wsDraft(key); if(d.eps[i] && d.eps[i].po) return; d.eps[i]={c:null,x:null}; pantalla.render(); }
export function wsRemovePair(key,i){ const d=wsDraft(key); d.pairs.splice(i,1); d.sel=null; pantalla.render(); }
export function wsClear(key){ const d=wsDraft(key); d.pairs=[]; d.eps=[{c:null,x:null},{c:null,x:null}]; d.sel=null; d.slot=null; pantalla.render(); }
export function wsAuto(key, silent){ const s=cur(); const L=s.leagues[key]; const d=wsDraft(key); const st=wsState(L);
  const sol=wsSolve(L.competitors, st.used, st.ep, d.pairs, d.eps.map(x=>x.c).filter(Boolean), WS_JORNADAS-L.played);
  if(!sol){ pantalla.toast('No hay forma de completar con esos cruces. Deshaz alguno.'); return false; }
  d.pairs=sol[0].pairs; const cs=sol[0].eps.slice(); const pool=state.freestylers.filter(f=>!L.competitors.includes(f.id) && !isJudgeOf(s,f.id,key) && !isSpeakerId(s,f.id)).sort((a,b)=>b.fama-a.fama).slice(0,30);
  const okPool=pool.filter(f=>!epRefuses(s,f));
  d.eps.forEach(e=>{ if(!e.c){ e.c=cs.find(c=>!d.eps.some(x=>x.c===c)); } if(!e.x){ const f=okPool[Math.floor(Math.random()*okPool.length)]; e.x=f&&f.id; } });
  if(!d.sede && isWS(key)) d.sede=SEDES[Math.floor(Math.random()*SEDES.length)];
  d.sel=null; if(!silent) pantalla.render(); return true; }
export function wsConfirm(key){ const s=cur(); const L=s.leagues[key]; const d=wsDraft(key);
  if(d.pairs.length!==9 || !d.eps.every(e=>e.c&&e.x) || (isWS(key) && !d.sede)) return;
  const st=wsState(L); const sol=wsSolve(L.competitors, st.used, st.ep, d.pairs, d.eps.map(e=>e.c), WS_JORNADAS-L.played);
  if(!sol){ pantalla.toast('Esos cruces no dejan un calendario válido.'); return; }
  const cur0=[...d.pairs.map(([a,b])=>({id:uid('m'), a, b, result:null})), ...d.eps.map(e=>({id:uid('m'), a:e.c, b:e.x, ep:true, result:null}))];
  L.rounds = L.rounds.slice(0,L.played).concat([cur0], wsRoundsFrom(sol.slice(1)));
  const fee=d.eps.reduce((a,e)=>a+(e.po?0:wsEpFee(fby(e.x),key)),0); state.company.money-=fee; s.fin.salaries+=fee; if(!L.epFees) L.epFees={}; L.epFees[L.played]=fee;
  if(!L.epUsed) L.epUsed={}; L.epUsed[L.played]=exOfferUse([...new Set(d.eps.map(e=>e.x))].map(fby));
  if(d.sede){ if(!L.wsSede) L.wsSede={}; L.wsSede[L.played]=d.sede; }
  L.confirmed[L.played]=true; delete state.ui['wsd_'+key]; state.ui['jnav_'+key]=L.played;
  pantalla.toast(`Cruces de la J${L.played+1} confirmados (extraplayers: ${money(fee)}).`); pantalla.render(); }
export function wsUnconfirm(key){ const s=cur(); const L=s.leagues[key]; const r=L.rounds[L.played];
  const fee=(L.epFees&&L.epFees[L.played])||0; state.company.money+=fee; s.fin.salaries-=fee; if(L.epFees) delete L.epFees[L.played];
  if(L.epUsed){ exOfferRestore(L.epUsed[L.played]); delete L.epUsed[L.played]; }
  delete L.confirmed[L.played];
  state.ui['wsd_'+key]={round:L.played, pairs:r.filter(m=>!m.ep).map(m=>[m.a,m.b]), eps:r.filter(m=>m.ep).map(m=>({c:m.a,x:m.b})).concat([{c:null,x:null},{c:null,x:null}]).slice(0,2), sel:null, slot:null, sede:(L.wsSede&&L.wsSede[L.played])||null};
  pantalla.render(); }
