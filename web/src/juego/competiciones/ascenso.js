import { addFama, runKnockout } from './red-bull.js'
import { udef } from './under.js'
import { LEAGUES, PAND_PROD, isWS, ldef, natKeys } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { clamp } from '../datos/generador-freestylers.js'
import { contractCost } from '../economia/contratos.js'
import { econMode } from '../economia/modos.js'
import { fxVal } from '../economia/patrocinadores.js'
import { exhibCost } from '../eventos/exhibiciones.js'
import { isAngry, isBanned, uqPush } from '../eventos/unicos.js'
import { isTeamRQ } from '../eventos/whatsapp.js'
import { activo, cur, fby, fname, state, uid } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { foreignLocked, isForeignTo, isPandemic, isSandbox } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { VIEW_RATE, battleViews, simulateFMSBattle } from '../simulacion/batallas-fms.js'
import { isWSF, lgSize, shuffle } from '../simulacion/ligas.js'
import { signedLeagueOf, toggleSign } from '../simulacion/pretemporada.js'
import { addHype, addLog, avgFama } from '../simulacion/simulacion.js'
import { lvFn } from '../staff/djs.js'
import { isSpeakerId, spkLv } from '../staff/hosts.js'
import { isJudgeId } from '../staff/jurados.js'

/* =========================================================================
   ASCENSO: Ranking de ascenso, FMS Under y Vida o muerte (play off)
   s.asc = {mode:'off'|'rank'|'under', vom:bool}  · se elige en pretemporada y decide quién sube la temporada siguiente
========================================================================= */
export function ascOf(s){ if(!s) return {mode:'off', vom:false}; if(!s.asc) s.asc={mode:'off', vom:false}; return s.asc; }
export function ascOn(s){ return ascOf(s).mode!=='off'; }
export function toggleSkipUnder(){ const s=cur(); s.skipUnder=!s.skipUnder; s.skipUnderSet=true; pantalla.render(); }
export function setAscMode(m){ const s=cur(); if(s.phase!=='pre') return;
  if(m==='under' && (state.company.stars||0)<1){ pantalla.toast('La FMS Under se desbloquea con 1 estrella.'); return; }
  const a=ascOf(s); a.mode=m; if(m==='off') a.vom=false; if(m!=='under') natKeys(s).forEach(k=>{ const L=s.leagues[k]; if(L) delete L.fuDate; }); pantalla.render(); }
export function toggleVom(){ const s=cur(); if(s.phase!=='pre') return; const a=ascOf(s); if(a.mode==='off'){ pantalla.toast('Primero elige Ranking de ascenso o FMS Under.'); return; } a.vom=!a.vom; pantalla.render(); }
/* ---------- puntos del Ranking de ascenso ---------- */
export const ASC_UNDER=[1500,1750,1500,1000];            // final, semis, cuartos, octavos (desde el final)
export const ASC_RB=[1500,2000,1500,1500];               // final, semis, cuartos, octavos
export let ASC_GAIN=null;   // puntos que se van sumando en la competición que se está jugando
export function ascAdd(s, id, pts){ if(!id || !pts) return; if(isTeamRQ(id, s)) pts=Math.round(pts*1.2); if(!s.ascPts) s.ascPts={}; s.ascPts[id]=(s.ascPts[id]||0)+pts; if(ASC_GAIN) ASC_GAIN[id]=(ASC_GAIN[id]||0)+pts; }
// liga nacional por la que asciende cada uno: la de su país; si su país no tiene FMS propia, cuenta para FMS Caribe
export function ascLeagueOf(f){ if(!f) return null; const c=fHome(f); const l=LEAGUES.find(x=>x.countries.includes(c)); return l ? l.key : 'fms_caribe'; }
export function ascAwardKO(s, B, table, mult, third){ if(!B || !B.rounds) return; const R=B.rounds; const n=R.length;
  R.forEach((r,ri)=>{ const fromEnd=n-1-ri; const p=table[fromEnd]||0; if(p) r.forEach(m=>{ if(m.result) ascAdd(s, m.result.winner, p*mult); }); });
  if(third && B.third && B.third.result) ascAdd(s, B.third.result.winner, third*mult); }
export function ascAwardUnder(s, ev){ if(ascOf(s).mode!=='rank') return; ASC_GAIN={};
  if(!ev.battles) ascAwardKO(s, ev.bracket, (udef(ev.key)||{}).pts||ASC_UNDER, 1, 0);   // la Monster Fu no da puntos de ascenso
  ev.ascGain=ASC_GAIN; ASC_GAIN=null; }
// tras una competición under: cuántos puntos de ascenso suma cada uno (solo los que cuentan para una FMS activa en la que no están)
export function ascGainRows(s, ev){ const G=ev && ev.ascGain; if(!G) return []; const nat=natKeys(s);
  return Object.entries(G).map(([id,pts])=>({id, pts, k:ascLeagueOf(fby(id))})).filter(r=>fby(r.id) && nat.includes(r.k) && !s.leagues[r.k].competitors.includes(r.id)).sort((a,b)=>b.pts-a.pts); }
export function ascAwardRB(s, ids, B, mult, ev){ if(ascOf(s).mode!=='rank') return; ASC_GAIN={}; (ids||[]).forEach(id=>ascAdd(s, id, 500*mult)); ascAwardKO(s, B, ASC_RB, mult, 500); if(ev) ev.ascGain=ASC_GAIN; ASC_GAIN=null; }
// ranking de una liga: los de su país que no están en ella esta temporada
export function ascRanking(s, k){ const L=s.leagues[k]; const d=ldef(k); if(!L || !d || !d.countries) return []; const P=s.ascPts||{};
  return Object.keys(P).map(id=>({id, pts:P[id]})).filter(r=>{ const f=fby(r.id); return f && r.pts>0 && ascLeagueOf(f)===k && !L.competitors.includes(r.id); })
    .sort((a,b)=>b.pts-a.pts || fby(b.id).nivel-fby(a.id).nivel); }
/* ---------- final de temporada: quién sube ---------- */
export function ascResolveEnd(s){ const a=ascOf(s); if(a.mode==='off') return; s.ascResult={};
  natKeys(s).forEach(k=>{ const L=s.leagues[k];
    if(a.mode==='under'){ const fu=L.fu; if(!fu || !fu.played) return; const R=fu.bracket.rounds; const semL=R[R.length-2].map(m=>m.result.loser);
      s.ascResult[k]={src:'under', list:[fu.champion, fu.runnerUp, ...semL].filter(Boolean), tie:null}; }
    else { const rk=ascRanking(s,k); if(!rk.length) return; const top=rk.filter(r=>r.pts===rk[0].pts);
      s.ascResult[k]={src:'rank', list:rk.slice(0,12).map(r=>r.id), tie: top.length>1 ? top.map(r=>r.id) : null}; }
    const r=s.ascResult[k]; addLog(s, s.day, `⬆️ ${ldef(k).name}: ${r.tie?`empate en el ranking de ascenso entre ${r.tie.map(fname).join(' y ')}`:`<b>${fname(r.list[0])}</b> asciende para la temporada que viene`}.`, 'gold'); });
}
// temporada nueva: datos de ascenso que trae cada liga
export function ascLeagueInit(L, key, prev){
  if(!prev || isWS(key) || !prev.ascResult || !prev.ascResult[key]) return;
  const r=prev.ascResult[key]; L.asc={src:r.src, list:r.list.slice()};
  if(r.tie) L.ascTie=r.tie.slice();
  if(prev.asc && prev.asc.vom){ const st=prev.leagues[key].finalStandings||[];
    if(st.length>=12){ L.poDef=st[9]||null; L.poDef2=st[8]||null; L.poDefPos=[10,9]; L.po={a:null, b:null, auto:true}; L.po2={a:null, b:null, auto:true}; if(r.src==='under') L.asc.noUp=true; }
    else { L.poDef=st[7]||null; L.poDefPos=[8]; L.po={a:null, b:null, auto:true}; } }
}
export function ascCandOk(s, k, id){ const f=fby(id); if(!f || !activo(id)) return false; const L=s.leagues[k];
  return !L.competitors.includes(id) && !signedLeagueOf(s,id) && !isJudgeId(s,id) && !isSpeakerId(s,id) && !isBanned(f) && !(s.refused||[]).includes(id); }
// firma al que asciende (fijo) y prepara el play off
export function ascSetup(s, k){ const L=s.leagues[k]; if(!L || !L.asc) return;
  if(!L.asc.noUp && !L.ascUp && !L.ascTie){ const up=L.asc.list.find(id=>ascCandOk(s,k,id)); if(up) ascSign(s,k,up); }
  ascPoSetup(s,k); }
// el que asciende (ranking, FMS Under o play off) con menos de 82 de nivel sube +3 (una vez por temporada)
export function ascBoost(s, id, k, why){ const f=fby(id); if(!f || f.nivel>=82 || f.ascBoost===s.year) return; f.nivel=Math.min(99, f.nivel+3); f.ascBoost=s.year; addLog(s, s.day, `⬆️ ${f.name} asciende a ${ldef(k).name}${why?' '+why:''}: +3 de nivel (${f.nivel}).`, 'good'); }
export function ascSign(s, k, id){ const L=s.leagues[k]; const f=fby(id); if(!f) return; ascBoost(s, id, k, L.asc&&L.asc.src==='under'?'como campeón de la FMS Under':'por el ranking');
  if(!L.competitors.includes(id)){
    if(L.competitors.length>=lgSize(k)){ const out=L.competitors.filter(x=>x!==L.poDef && x!==L.poDef2).sort((a,b)=>fby(a).fama-fby(b).fama)[0] || L.competitors[L.competitors.length-1]; toggleSign(k, out, true); }
    const sal=ascSal(f,k); L.competitors.push(id); L.contracts[id]=sal; state.company.money-=sal; s.fin.salaries+=sal; }
  L.ascUp=id; delete L.ascTie; }
export function ascPoSetup(s, k){ const L=s.leagues[k]; if(!L.po || !L.po.auto || !L.asc) return;
  if(!L.ascUp && !L.asc.noUp){ L.po.b=null; if(L.po2) L.po2.b=null; return; }
  // 10 competidores: el 2º del ascenso contra el 8º · 11 jornadas: 2º vs 10º y 3º vs 9º (FMS Under: campeón vs 10º y finalista vs 9º)
  const cands=L.asc.list.filter(id=>id!==L.ascUp && ascCandOk(s,k,id));
  L.po.b=cands[0]||null; if(L.po2 && L.po2.auto) L.po2.b=cands[1]||null;
  if(!L.po.a && L.poDef && L.competitors.includes(L.poDef)) L.po.a=L.poDef;
  if(L.po2 && !L.po2.a && L.poDef2 && L.competitors.includes(L.poDef2) && L.poDef2!==L.po.a) L.po2.a=L.poDef2;
  if(L.po2 && !L.po2.b) delete L.po2;
  if(!L.po.b){ if(L.po2){ L.po=L.po2; delete L.po2; } else delete L.po; } }
export function ascChoose(k, id){ const s=cur(); if(s.phase!=='pre') return; const L=s.leagues[k]; if(!L || !L.ascTie || !L.ascTie.includes(id)) return;
  L.asc.list=[id, ...L.ascTie.filter(x=>x!==id), ...L.asc.list.filter(x=>!L.ascTie.includes(x))]; ascSign(s,k,id); ascPoSetup(s,k); pantalla.toast(`${fname(id)} asciende a ${ldef(k).name}.`); pantalla.render(); }
// si el que asciende rechaza la FMS: entra el siguiente de la lista
export function ascNextFor(s, k, outId){ const L=s.leagues[k]; if(!L || !L.asc) return null;
  return L.asc.list.find(id=>id!==outId && !L.competitors.includes(id) && !(s.refused||[]).includes(id) && !poList(L).some(P=>P.b===id) && activo(id) && !signedLeagueOf(s,id) && !isJudgeId(s,id)) || null; }
/* ---------- FMS Under: torneo de 8 al final de cada liga ---------- */
export function fuDef(k){ const d=ldef(k); return {key:'fu_'+k, name:'FMS Under '+d.name.replace(/^FMS /,''), short:'U-'+d.short, color:d.badge, fg:d.fg}; }
export function fuOn(s){ return ascOf(s).mode==='under'; }
export function fuByDay(s){ const m={}; if(!fuOn(s)) return m; natKeys(s).forEach(k=>{ const L=s.leagues[k]; if(L && L.fuDate!=null) m[L.fuDate]=k; }); return m; }
export function fuDraw(s, k){ const L=s.leagues[k]; const d=ldef(k);
  const pool=state.freestylers.filter(f=>ascLeagueOf(f)===k && f.nivel<85 && f.fama<85 && !L.competitors.includes(f.id) && !signedLeagueOf(s,f.id) && !isJudgeId(s,f.id) && !isSpeakerId(s,f.id) && !isBanned(f));
  let ids=shuffle(pool).slice(0,8).map(f=>f.id);
  if(ids.length<8){ const more=shuffle(state.freestylers.filter(f=>!ids.includes(f.id) && f.nivel<85 && f.fama<85 && !natKeys(s).some(x=>s.leagues[x].competitors.includes(f.id)))).slice(0,8-ids.length).map(f=>f.id); ids=ids.concat(more); }
  return ids; }
export function runFMSUnder(s, k, d){ econMode(); const L=s.leagues[k]; if(!L.fu) L.fu={}; const fu=L.fu; if(fu.played) return;
  const ids=fu.participants && fu.participants.length===8 ? fu.participants : fuDraw(s,k);
  const r=runKnockout(fu.order && fu.order.length===8 ? fu.order.slice() : shuffle(ids), null, 0.3*(1+0.08*(state.company.stars||0))*(isPandemic()?1.1:1));
  Object.assign(fu, r, {participants:ids, played:true, day:d});
  addHype(r.champion, 6); addFama(r.champion, 3);
  const views=r.bracket.rounds.flat().reduce((a,m)=>a+(m.views||0),0); const vi=Math.round(views*VIEW_RATE);
  const cost=Math.round((2500+600*(state.company.stars||0))*(isPandemic()?0.6*PAND_PROD:1)); const tk=isPandemic()?0:Math.round(1500+avgFama(ids)*30);
  state.company.money+=vi+tk-cost; s.fin.income+=vi+tk; s.fin.views=(s.fin.views||0)+vi; s.fin.production+=cost; fu.views=views; fu.money=vi+tk-cost;
  L.hype=clamp(L.hype+3,0,100); s.lastFmsDay=d;
  addLog(s, d, `⬆️ <b>${fname(r.champion)}</b> gana la ${fuDef(k).name} ante ${fname(r.runnerUp)} y asciende a ${ldef(k).name} la temporada que viene.`, 'gold');
}
export var FU_ANIM=null;
/* ---------- Vida o muerte (play off) ---------- */
export function poList(L){ return L ? [L.po, L.po2].filter(Boolean) : []; }
export function poActiveP(P){ return !!(P && P.a && P.b && !P.done); }
export function poActive(L){ return poList(L).some(poActiveP); }
// puestos de la clasificación que van al Vida o muerte la temporada siguiente (8º; en 11 jornadas, 10º y 9º)
export function poPosIds(s, L){ if(!(s.asc && s.asc.vom) || isWS(L.key)) return []; const st=L.finalStandings||[]; return st.length>=12 ? [st[9], st[8]].filter(Boolean) : [st[7]].filter(Boolean); }
export function poPickA(k, id, n){ const s=cur(); if(s.phase!=='pre') return; const L=s.leagues[k]; const P=n===2?L.po2:L.po; if(!P || !L.competitors.includes(id) || id===L.ascUp) return; const O=n===2?L.po:L.po2; if(O && O.a===id) O.a=null; P.a=id; pantalla.render(); }
export function poRemove(k){ const s=cur(); if(s.phase!=='pre') return; const L=s.leagues[k]; if(L.po && L.po.auto){ pantalla.toast('Este Vida o muerte viene del ascenso: no se puede quitar, pero puedes elegir quién lo juega.'); return; } delete L.po; pantalla.render(); }
export function poSaveManual(k){ const s=cur(); const L=s.leagues[k]; const d=state.ui.poM; if(!d || !d.a || !d.b) return; if(foreignLocked() && isForeignTo(k,fby(d.b))){ pantalla.toast(isPandemic()?'En Pandemia no se puede fichar fuera del país de la liga.':'Los fichajes de otros países se desbloquean con la primera estrella de la empresa.'); return; } const old=L.po; L.po={a:d.a, b:d.b, manual:true}; if(!poCanPay(s,L)){ pantalla.toast(`No te llega: para este Vida o muerte necesitas ${money(poNeed(s,L))} en caja.`); L.po=old; if(!old) delete L.po; return; } state.ui.poM=null; pantalla.closeModal(); pantalla.toast(`Vida o muerte: ${fname(d.a)} contra ${fname(d.b)} en la J1.`); pantalla.render(); }
// sustituye en la liga al perdedor del play off por el ganador (se queda con su contrato)
export function poSwap(s, L, oldId, newId, fromRound){ const i=L.competitors.indexOf(oldId); if(i<0 || L.competitors.includes(newId)) return; L.competitors[i]=newId;
  if(L.contracts[newId]==null) L.contracts[newId]=L.contracts[oldId]||contractCost(fby(newId),L.key); delete L.contracts[oldId];
  L.rounds.forEach((r,ri)=>{ if(ri<fromRound) return; r.forEach(m=>{ if(m.po) return; if(m.a===oldId) m.a=newId; if(m.b===oldId) m.b=newId; }); }); }
export function poRun(s, L, d, round){ if(L.played!==0) return; poList(L).filter(poActiveP).forEach(P=>poRun1(s, L, d, round, P)); }
export function poRun1(s, L, d, round, P){ let m;
  if(isWSF(L.key)){ m=round.find(x=>x.ep && x.a===P.a && x.b===P.b); if(!m) return; m.po=true; }
  else { m={id:uid('x'), a:P.a, b:P.b, result:null, ex:true, po:true}; }
  simulateFMSBattle(m, lvFn(L.key, fxVal(L.key,'nivel')+spkLv(L.key), !isWSF(L.key)));
  if(!isWSF(L.key)){ m.views=Math.round(battleViews(m, 0.8*(1+0.08*state.company.stars))*1.2); P.m=m; }
  const w=m.result.winner; P.done=true; P.winner=w;
  poPay(s, L, P, w);
  if(w===P.b){ poSwap(s, L, P.a, P.b, 0); ascBoost(s, P.b, L.key, 'tras ganar el Vida o muerte'); if(isWSF(L.key)) m.epFor=P.b; addLog(s, d, `⚔️ Vida o muerte en ${ldef(L.key).name}: <b>${fname(P.b)}</b> gana a ${fname(P.a)} y entra en la liga.`, 'gold'); }
  else addLog(s, d, `⚔️ Vida o muerte en ${ldef(L.key).name}: <b>${fname(P.a)}</b> gana a ${fname(P.b)} y se queda en la liga.`, 'good');
}
// FMS México: si la empresa ha enfadado a Azuky, 5 días después de enseñar el line up sus fans se rebelan (−15% de taquilla; en pandemia, −15% de visitas)
export function azukyCheck(s, k, d){ if(k!=='fms_mexico') return; const az=state.freestylers.find(f=>f.name==='Azuky'); if(!az || !isAngry(az)) return;
  if((s.uq||[]).some(x=>x.type==='azuky' && x.key===k)) return; uqPush(s, {day:d+5, type:'azuky', key:k, fid:az.id}); }
// Vida o muerte: el ganador cobra su sueldo de la liga; el que pierde cobra como una exhibición.
// El de tu line up ya está pagado: si gana el aspirante, se devuelve ese contrato y se paga el del aspirante.
export function poNeed(s, L){ return poList(L).reduce((t,P)=>{ if(!P.a || !P.b || P.done) return t; const ca=L.contracts[P.a]!=null ? L.contracts[P.a] : contractCost(fby(P.a),L.key), cb=P.auto ? ascSal(fby(P.b),L.key) : contractCost(fby(P.b),L.key);
  return t + Math.max(0, cb-ca) + Math.max(exhibCost(fby(P.a),L.key), exhibCost(fby(P.b),L.key)); }, 0); }
export function poCanPay(s, L){ return isSandbox() || state.company.money>=poNeed(s,L); }
export function poPay(s, L, P, w){ const loser=w===P.a?P.b:P.a;
  if(w===P.b){ const ca=L.contracts[P.a]||0, cb=P.auto ? ascSal(fby(P.b),L.key) : contractCost(fby(P.b),L.key); state.company.money+=ca-cb; s.fin.salaries+=cb-ca; L.contracts[P.b]=cb; }
  const ex=exhibCost(fby(loser),L.key); state.company.money-=ex; s.fin.salaries+=ex; P.paid={w, loser, ex}; }
// el que sube por ascenso (o gana el Vida o muerte del ascenso) cobra la mitad su primera temporada
export function ascSal(f, k){ return Math.round(contractCost(f,k)*0.5/100)*100; }
