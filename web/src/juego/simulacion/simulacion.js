import {
  ascGainRows, ascOf, ascResolveEnd, ascSetup, azukyCheck, fuByDay, poActive, poList,
  poRun, runFMSUnder,
} from '../competiciones/ascenso.js'
import {
  LOCAL_BONUS, RB_INT, WEEKDAY_TICKET, addFama, isPrimeDay, koSpread, rbByDay, rbDraw,
  rbEvent, rbNeedsVote, runKnockout, runRBEvent, runRBInter, sedeBonus, uqLocalismo,
} from '../competiciones/red-bull.js'
import { runUnder, udef, under2Generate, underByDay } from '../competiciones/under.js'
import { wsBuildRounds } from '../competiciones/world-series.js'
import {
  INTL, JORNADAS, MESES, PAND_BIGLOSS, PAND_HYPE, PAND_PROD, PAND_TOL, WS, WS_JORNADAS,
  decayRate, isWS, ldef, natKeys,
} from '../datos/constantes.js'
import { styleOf } from '../datos/estilos.js'
import { clamp, rint, rnd } from '../datos/generador-freestylers.js'
import { LU_DAYS } from '../datos/textos/twiteros.js'
import { econMode, minLineupCost, salaryRaise } from '../economia/modos.js'
import { fxVal, leagueHasFx, spState, sponsorIncome, sponsorOffers } from '../economia/patrocinadores.js'
import { cityEventsAfter, cityEventsRoll } from '../eventos/ciudades.js'
import { applyExhibEvent, applyStream, exViewMult, scheduleStream } from '../eventos/exhibiciones.js'
import {
  UQ_PERF, WS_SHORT, ponerUqPerf, ponerWsShort, uqAfterJornada, uqApply, uqAuto, uqAutoReplace,
  uqCheckUnavailable, uqPush, uqSeasonStart, uqViewMult, uqViral, uqZaskoRoll,
} from '../eventos/unicos.js'
import { TECH_EV, TECH_P, azEcatCheck, cdmxRoll, rqExBoost, teamRQFixDay, teamRQSelect } from '../eventos/whatsapp.js'
import { activo, cur, fby, fname, state, uid } from '../nucleo/estado.js'
import { dateToDay, daysInYear, money, moneyK, monthOf } from '../nucleo/fechas.js'
import { mundo } from '../nucleo/ganchos.js'
import { newSeason, sandboxUnlocked, unlockSandbox } from '../nucleo/guardado.js'
import { isPandemic, isSandbox } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { chGenerate } from '../redes/campeon.js'
import { icGenerate, pvGenerate } from '../redes/enfrentamientos.js'
import { luGenerate } from '../redes/textos.js'
import {
  PAIR_DEADLINE, RIVAL_DEFER, SPK_BH, TICKET_MULT, VIEW_RATE, battlePTB, battleViews,
  fmtViews, isRival, jornadaOrder, noBackToBack, ponerRivalDefer, ponerSpkBh, ptbOf,
  simulateFMSBattle, tiagoViews,
} from './batallas-fms.js'
import { eventsByDay, lastFmsDay, monthsWithEvents } from './calendario.js'
import { pairKey } from './enfrentamientos.js'
import { buildRoundRobin, computeStandings, isWSF, nJ, natWSF, shuffle } from './ligas.js'
import { preseasonIssues, preselectRoster } from './pretemporada.js'
import { venueEnsure } from './sedes.js'
import { TRF_FX, TRF_PTB, ponerTrfPtb, trfInit, trfRes, trfReveal } from './traspasos.js'
import { djLv, djVal, lvFn } from '../staff/djs.js'
import { spkLv, spkVal } from '../staff/hosts.js'
import { intlSpkAuto, intlSpkCands } from '../staff/internacional.js'
import { intlJdAuto, intlJdCands, jdBiasKO, jdBy, jdSeasonStart } from '../staff/jurados.js'

/* =========================================================================
   SIMULACIÓN
========================================================================= */
export function addLog(s, day, text, type){ s.log.unshift({day, text, type:type||''}); if(s.log.length>200) s.log.length=200; }
export function avgFama(ids){ return ids.length ? ids.reduce((a,id)=>a+fby(id).fama,0)/ids.length : 0; }
export function styleVariety(ids){
  const c={}; ids.forEach(id=>{ const st=styleOf(fby(id)); c[st]=(c[st]||0)+1; });
  const n=Object.keys(c).length, max=Math.max(0,...Object.values(c));
  const rep=Object.entries(c).filter(([k,v])=>v>=4).map(([k])=>k);
  const bonus = rep.length ? -25 : Math.round(Math.max(0,n-3)*2.5);
  return {n, max, rep, bonus, counts:c};
}
// una temporada ya empezada conserva su formato (5 / 9 / 11 jornadas) aunque algo lo hubiera cambiado: se deduce de las jornadas ya creadas
export function fmtRepair(s){ if(!s || s.phase==='pre') return; if(s.formatLocked){ s.format=s.formatLocked; return; }
  const n=natKeys(s).map(k=>(s.leagues[k].rounds||[]).length).find(x=>x>0); if(!n) return;
  if(n===WS_JORNADAS) s.format='ws'; else if(n===11) s.format='f11'; else if(s.format==='ws'||s.format==='f11') s.format='short';
  s.formatLocked=s.format; }
export function startSeason(){
  const s=cur(); const issues=preseasonIssues(s);
  if(issues.length){ pantalla.toast(issues[0]); return; }
  mundo.alArrancar();
  const stars=state.company.stars;
  s.activeKeys.forEach(k=>{
    const L=s.leagues[k];
    L.dates.sort((a,b)=>a-b);
    L.rounds= isWSF(k) ? wsBuildRounds(L) : buildRoundRobin(shuffle(L.competitors));
    let h = 30 + avgFama(L.competitors)*0.35 + stars*3;
    if(L.prevHype!=null) h += (L.prevHype-50)*0.2;
    const sv=styleVariety(L.competitors); h += sv.bonus; L.styleVar=sv; h += mundo.hypeInicial(k);
    if(isWS(k)){ const nc={}; L.competitors.forEach(id=>{ const c=fby(id).country; nc[c]=(nc[c]||0)+1; }); const rep4=Object.entries(nc).filter(([c,v])=>v>=4).map(([c])=>c);
      if(rep4.length){ L.competitors.forEach(id=>{ const f=fby(id); f.hype=Math.round(clamp((f.hype||50)*0.9,1,99)*10)/10; });
        addLog(s, 0, `${WS.name}: la comunidad se queja de que el cartel tiene demasiados de ${rep4.join(' y ')}. La plantilla pierde un 10% de hype.`, 'bad'); } }
    try{ trfInit(s, L, k); }catch(e){ console.error(e); }
    const sk=state.freestylers.find(f=>f.name==='Skone'); L.skoneMx=false;
    if(k==='fms_mexico' && sk && L.competitors.includes(sk.id) && trfRes(sk,k,s.year)>0){ sk.hype=99; L.skoneMx=true; const again=sk.trf[k].y!==s.year;
      addLog(s, 0, again ? '🇲🇽 Skone sigue en FMS México tras su temporadón: hype al máximo y +10% de taquilla en la liga.' : '🇲🇽 Skone llega a FMS México y revienta las redes: hype al máximo y +10% de taquilla en la liga.', 'gold'); }
    if(sv.rep.length){ L.competitors.forEach(id=>{ const f=fby(id); f.hype=Math.round(clamp((f.hype||50)*0.8,1,99)*10)/10; });
      addLog(s, 0, `${ldef(k).name}: demasiados ${sv.rep.join(' y ')} en el cartel. El público lo ve repetitivo: la liga arranca con mucho menos hype y la plantilla pierde un 20%.`, 'bad'); }
    else if(sv.bonus>0) addLog(s, 0, `${ldef(k).name}: cartel variado (${sv.n} estilos distintos), +${sv.bonus} de hype de salida.`, 'good');
    L.hype = clamp(Math.round(h),5,95);
    L.lastEventDay = -14; L.played=0; L.finished=false;
  });
  s.lastFmsDay=-14; jdSeasonStart(s);
  s.phase='live'; s.day=0; state.ui.calMonth=null; s.formatLocked=s.format;   // el formato ya no puede cambiar en toda la temporada
  try{ teamRQSelect(s); }catch(e){ console.error(e); }
  rbDraw(s);
  try{ under2Generate(s, 0); }catch(e){ console.error(e); }
  try{ teamRQFixDay(s); }catch(e){ console.error(e); }
  s.repStart=state.company.reputation; s.starsStart=state.company.stars;
  addLog(s, 0, `Arranca la temporada ${s.year} con ${s.activeKeys.length} liga(s)${s.intlEnabled?' + Internacional':''}.`, 'gold');
  pantalla.goto('dashboard');
}
/* ---------- Hype de freestylers ---------- */
export const HYPE_STREAK = 0.6;    // por victoria: 0,6 × racha (1ª +0,6, 2ª +1,2, 3ª +1,8…)
export const LEGEND_HYPE = 1.5;   // las leyendas ganan un 50% más de hype
export function absDay(){ const s=cur(); return s? s.year*366+(s.day||0) : 0; }
export function addHype(id, n){ const f=fby(id); if(!f||!n) return; if(n>0 && f.legend) n*=LEGEND_HYPE; f.hype=Math.round(clamp((f.hype||50)+n,1,99)*10)/10; }
export function hypeOf(id){ const f=fby(id); return f? Math.round(f.hype||0) : 0; }
export function isUpset(W, Lo){ return (Lo.nivel-W.nivel)>=8 || (Lo.legend && !W.legend && Lo.nivel>W.nivel); }
export function battleHype(W, Lo){
  W.lastB=Lo.lastB=absDay();
  W.streak=(W.streak||0)+1; Lo.streak=0;
  let g=Math.min(HYPE_STREAK*W.streak, 6);
  if(isUpset(W,Lo)) g += 2 + Math.max(0,Lo.nivel-W.nivel)*0.35 + (Lo.legend?3:0);
  addHype(W.id, g);
}
// premios de hype por competiciones (final, título y finales "imposibles")
export function finalHype(champ, runner, big){
  const C=fby(champ), R=fby(runner); if(!C||!R) return '';
  addHype(runner, big?8:3);
  addHype(champ, big?14:6);
  if(isUpset(C,R)){ const extra=(big?14:8)+Math.max(0,R.nivel-C.nivel)*0.6; addHype(champ, extra); return ` ¡Final sorpresa! ${C.name} dispara su hype.`; }
  return '';
}
export let CF_KO=false;   // Compare Flow puede trabarse en las eliminatorias del Internacional
export function simulateBattle(m, bonus){
  const A=fby(m.a), B=fby(m.b);
  const na=A.nivel+(bonus?bonus(A.id):0), nb=B.nivel+(bonus?bonus(B.id):0);
  const pA = 1/(1+Math.pow(10,(nb-na)/18));
  let aWins = Math.random()<pA;
  if(CF_KO){ const cf=[A,B].find(f=>f.name==='Compare Flow'); if(cf && Math.random()<0.25){ m.trabado=cf.id; aWins = cf.id!==A.id; } }
  const W=aWins?A:B, Lo=aWins?B:A;
  const diff=Math.abs(A.nivel-B.nivel);
  const tiebreak = Math.random() < (diff<6?0.32:(diff<12?0.2:0.1));
  m.result={winner:W.id, loser:Lo.id, tiebreak};
  battleHype(W, Lo);
  return {upset: (Lo.nivel-W.nivel)>=10, tiebreak, W, Lo};
}
export function runLeagueJornada(s, L, d){
  econMode();
  venueEnsure(L, L.played);
  const def=ldef(L.key); const stars=state.company.stars;
  const round=L.rounds[L.played]; const jn=L.played+1;
  let replicas=0, upsets=0, highlight=null;
  if(L.tiago && L.tiago.j===L.played){ round.forEach(m=>{ if(pairKey(m.a,m.b)===pairKey(L.tiago.a,L.tiago.b)) m.tiago=true; }); }
  if(L.gall && L.gall.j===L.played){ round.forEach(m=>{ if(m.b && pairKey(m.a,m.b)===pairKey(L.gall.a,L.gall.b)) m.gall=true; }); }
  ponerWsShort(isWSF(L.key));
  if(L.played===0 && poActive(L)) poRun(s, L, d, round);   // Vida o muerte: primera batalla de la J1
  let ord=isWSF(L.key) ? noBackToBack(jornadaOrder(round), round) : jornadaOrder(round);
  { const pi=ord.findIndex(([i])=>round[i] && round[i].po); if(pi>0){ const x=ord.splice(pi,1)[0]; ord.unshift(x); } }
  if(!L.ord) L.ord=[]; L.ord[L.played]=ord;
  const zk=uqZaskoRoll(s, L);
  const cityEv=cityEventsRoll(s, L, round);
  ponerTrfPtb({}); round.forEach(m=>[m.a,m.b].forEach(id=>{ const r=id&&trfRes(fby(id), L.key, s.year); if(r) TRF_PTB[id]= r>0?TRF_FX.good.ptb:TRF_FX.bad.ptb; }));   // eventos de ciudad: pasan durante la jornada
  if(isWS(L.key) && L.wsSede && L.wsSede[L.played]){ const sd=L.wsSede[L.played]; round.forEach(m=>[m.a,m.b].forEach(id=>{ const f=fby(id); if(f && f.country===sd) UQ_PERF[id]=(UQ_PERF[id]||0)+LOCAL_BONUS; })); }
  const azE = L.azEcat && L.azEcat.j===L.played ? L.azEcat.id : null; if(azE) UQ_PERF[azE]=(UQ_PERF[azE]||0)+10;   // Azuky en Ecatepec
  const cdmx=cdmxRoll(s, L, round);   // Ciudad de México: el público empuja a los mexicanos contra los extranjeros   // Zasko: buen o mal día (se sabe al día siguiente)
  const cartel=mundo.cartel(L, round);
  ord.forEach(([i])=>{ const m=round[i]; if(m.postponed || !m.b || m.result) return;
    const r=simulateFMSBattle(m, lvFn(L.key, fxVal(L.key,'nivel')+spkLv(L.key), m.ex));
    if(r.tiebreak) replicas++;
    if(r.upset){ upsets++; if(!highlight) highlight=`sorpresa: ${r.W.name} tumba a ${r.Lo.name}`; }
  });
  if(!highlight && replicas) { const m=round.find(x=>x.result && x.result.tiebreak); highlight=`${fname(m.result.winner)} gana a ${fname(m.result.loser)} en réplica`; }
  const prime=isPrimeDay(s.year,d) || leagueHasFx(L.key,'weekday');
  const JF = natWSF(L.key) ? JORNADAS/WS_JORNADAS : 1;
  const income = isPandemic() ? 0 : Math.round((L.azukyFans?0.85:1) * JF * (isWS(L.key)?2.2:1) * (L.skoneMx?1.1:1) * ((L.key==='fms_chile'||L.key==='fms_mexico')?1.3:1) * (5000 + avgFama(L.competitors)*110) * (0.35 + L.hype/70) * (1+0.06*stars) * (prime?1:WEEKDAY_TICKET) * TICKET_MULT * (1+fxVal(L.key,'ticket')) * mundo.taquilla(L.key) * cartel.taquilla);
  L.lastTicket=income;
  const vmBase=0.8*(isWS(L.key)?1.6:1)*(1+0.08*stars)*(1+fxVal(L.key,'views'))*(leagueHasFx(L.key,'nivel')?1.03:1)*(leagueHasFx(L.key,'playz')?0.7:1)*(leagueHasFx(L.key,'rq')?(L.key==='fms_mexico'?0.3:0.9):1)*(isPandemic()?1.1:1)*mundo.visitas(L.key);   // en pandemia la gente ve más batallas desde casa
  const vm=vmBase*(isWS(L.key)?0.4:(natWSF(L.key)?0.55:0.7))*((isPandemic() && L.azukyFans)?0.85:1);
  ponerUqPerf({}); ponerTrfPtb({});
  ponerSpkBh(spkVal(L.key,'bhype')); ponerRivalDefer(true); round.forEach((m,i)=>{ m.views = (m.postponed||!m.b) ? 0 : Math.round(battleViews(m, vm)*uqViewMult(s,L,m,zk)*(cartel.visitas[i]??1)); if(m.tiago && m.result) m.views=Math.max(m.views, tiagoViews()); }); ponerRivalDefer(false);
  round.forEach((m,mi)=>{ if(m.views && isRival(m.a,m.b) && Math.random()<0.75) uqPush(s, {day:d+1, type:'rival', key:L.key, j:L.played, mi, a:m.a, b:m.b, w:m.result&&m.result.winner, v:rint(0,13)}); });
  if(azE) UQ_PERF[azE]=10;   // también en su exhibición
  rqExBoost(L);   // patrocinador RQ: los Under (y los RQ) rinden más en las exhibiciones
  const fx = L.fexhib && L.fexhib[L.played];
  if(fx && fby(fx.a) && fby(fx.b)){ const m=fx.m={id:uid('x'), a:fx.a, b:fx.b, result:null, ex:true, forced:true}; simulateFMSBattle(m, lvFn(L.key, (leagueHasFx(L.key,'nivel')?2:0)+spkLv(L.key), true)); m.views=Math.round(battleViews(m, vmBase)*exViewMult(m)); }
  const ex = L.exhib && L.exhib[L.played];
  if(ex && fby(ex.a) && fby(ex.b)){
    const m=ex.m={id:uid('x'), a:ex.a, b:ex.b, result:null, ex:true};
    simulateFMSBattle(m, lvFn(L.key, (leagueHasFx(L.key,'nivel')?2:0)+spkLv(L.key), true)); m.views=Math.round(battleViews(m, vmBase)*exViewMult(m)*(ex.gall?1.5:1)); if(ex.gall) m.gall=true;
    const all=round.filter(r=>r.result).flatMap(r=>ptbOf(r)); const avg=all.reduce((a,x)=>a+x,0)/Math.max(1,all.length); const p=ptbOf(m);
    ex.good=[p[0]>=avg*0.97 || (m.result.winner===m.a && p[0]>=avg*0.9), p[1]>=avg*0.97 || (m.result.winner===m.b && p[1]>=avg*0.9)];
    if(!s.exEvents) s.exEvents=[];
    s.exEvents.push({day:d+7, key:L.key, j:L.played, ids:[ex.a,ex.b], good:ex.good.slice(), done:false});
  }
  if(natWSF(L.key)){ const pl=round.filter(m=>m.result && !m.ep); const all=pl.flatMap(r=>ptbOf(r)||[]); const avg=all.reduce((a,x)=>a+x,0)/Math.max(1,all.length);
    round.filter(m=>m.ep && m.result && fby(m.b)).forEach(m=>{ const p=ptbOf(m); if(!p) return; const g=p[1]>=avg*0.97 || (m.result.winner===m.b && p[1]>=avg*0.9);
      if(!s.exEvents) s.exEvents=[]; s.exEvents.push({day:d+7, key:L.key, j:L.played, ids:[m.b], good:[g], ep:true, vs:m.a, done:false}); }); }
  ponerWsShort(false); ponerSpkBh(0); ponerUqPerf({});
  if(cdmx) uqPush(s, {day:d+1, type:'cdmx', key:L.key, j:L.played, skone:cdmx.skone});
  if(['fms_mexico','fms_chile','fms_colombia'].includes(L.key) && Math.random()<TECH_P) uqPush(s, {day:d+1, type:'tech', key:L.key, j:L.played, v:rint(0,TECH_EV.length-1)});
  const views = round.reduce((a,m)=>a+m.views,0) + (ex&&ex.m ? ex.m.views : 0) + (fx&&fx.m ? fx.m.views : 0) + (L.played===0 ? poList(L).reduce((a,P)=>a+(P.m&&P.m.views||0),0) : 0);
  uqAfterJornada(s, L, round, d, zk);
  cityEventsAfter(s, L, round, d, cityEv);
  const viewsIncome = Math.round(views*VIEW_RATE*(1+djVal(L.key,'ytmoney')));
  // MVP: más puntos sumando los 5 jueces
  let mvp=null; round.forEach(m=>{ const p=ptbOf(m); if(!p) return; [[m.a,p[0]],[m.b,p[1]]].forEach(([id,pts])=>{ if(!L.competitors.includes(id)) return; if(!mvp||pts>mvp.pts) mvp={id,pts}; }); });
  if(!L.mvps) L.mvps=[]; L.mvps[L.played]=mvp;
  if(mvp && leagueHasFx(L.key,'mvp')){ addFama(mvp.id,2); addHype(mvp.id,4); }
  if(mvp && djVal(L.key,'mvphype')) addHype(mvp.id, djVal(L.key,'mvphype'));
  { const hv=fxVal(L.key,'hype'); if(hv) L.competitors.forEach(id=>addHype(id,hv)); }
  const spon = Math.round(sponsorIncome(L.key)*JF);
  const cost = Math.round((7600 + 1000*stars + 500*(s.activeKeys.length-1)) * (1-fxVal(L.key,'prod')) * (isPandemic()?0.6*PAND_PROD:1) * (JF>1?1.6:1) * mundo.produccion(L.key));   // producción: más cara cuanto más grande es la empresa
  state.company.money += income + viewsIncome + spon - cost;
  mundo.alCobrar(L.key, {taquilla:income, patrocinio:spon, produccion:cost});
  s.fin.sponsors=(s.fin.sponsors||0)+spon;
  s.fin.income += income + viewsIncome + spon; s.fin.views=(s.fin.views||0)+viewsIncome; s.fin.production += cost; L.income += income + viewsIncome;
  const rep = Math.round((L.hype/8 + replicas + upsets + fxVal(L.key,'rep'))*JF);
  state.company.reputation += rep;
  const hypeGain = 5 + replicas*1.5 + upsets*2;
  L.hype = clamp(L.hype + hypeGain, 0, 100);
  fmsHypeShare(s, L.key, hypeGain);
  scheduleStream(s, L.key, L.played, d);
  L.played++; L.lastEventDay=d; s.lastFmsDay=d;
  addLog(s, d, `<b>${def.name} · J${jn}</b>: ${highlight||round.filter(m=>m&&m.b).length+' batallas sin sorpresas'}. MVP ${mvp?fname(mvp.id):'—'}. Taquilla ${isPandemic()?'0 (pandemia)':moneyK(income)+(prime?'':' (entre semana)')}, ${fmtViews(views)} visitas (${moneyK(viewsIncome)})${spon?`, patrocinios ${moneyK(spon)}`:''}, +${rep} rep.`, 'good');
  if(L.played>=nJ(L.key)){
    L.finished=true;
    L.finalStandings=computeStandings(L).map(r=>r.id);
    L.relegated= isWS(L.key) ? [] : L.finalStandings.slice(-2);
    addHype(L.finalStandings[0], 6); addHype(L.finalStandings[1], 2); try{ chGenerate(s, L.key); }catch(e){ console.error(e); }
    try{ trfReveal(s, L, d); }catch(e){ console.error(e); }
    addLog(s, d, `🏆 <b>${fname(L.finalStandings[0])}</b> campeón de ${def.name}.${L.relegated.length?` Descienden ${L.relegated.map(fname).join(' y ')}.`:''}`, 'gold');
  }
}
/* --- clasificación al Internacional (mismo sistema que el gestor original) --- */
export function bestOf(ids, s){
  // desempate para comodines: puntos en su liga, luego nivel
  const pts={};
  natKeys(s).forEach(k=>{ computeStandings(s.leagues[k]).forEach(r=> pts[r.id]=r.pts); });
  return ids.slice().sort((a,b)=> (pts[b]||0)-(pts[a]||0) || fby(b).nivel-fby(a).nivel);
}
export function intlQualifiers(s){
  const keys=natKeys(s); const n=keys.length;
  const st=k=> s.leagues[k].finalStandings;
  if(n===4){ const out=[]; for(let p=0;p<4;p++) keys.forEach(k=> out.push(st(k)[p])); return {ids:out, note:'Top 4 de cada liga.'}; }
  if(n===5){
    const out=[]; for(let p=0;p<3;p++) keys.forEach(k=> out.push(st(k)[p]));
    const wc=bestOf(keys.map(k=>st(k)[3]), s)[0]; out.push(wc);
    return {ids:out, note:`Top 3 de cada liga + comodín: ${fname(wc)} (mejor cuarto).`, wildcards:[wc]};
  }
  // 6 ligas: top 2 (12) + cupo de campeón + 3 comodines entre terceros
  const D=s.defendingChampion && activo(s.defendingChampion) ? s.defendingChampion : null; const top2=[]; keys.forEach(k=>{ top2.push(st(k)[0], st(k)[1]); });
  let dKey=null, dPos=null;
  if(D) keys.forEach(k=>{ const i=st(k).indexOf(D); if(i>=0 && dKey==null){ dKey=k; dPos=i; } });
  let extra=null, exclude=null, note='';
  if(dKey!=null && dPos<=1){ extra=st(dKey)[2]; exclude=dKey; note=`El campeón vigente ya entró por su liga; ${fname(extra)} (3º de ${ldef(dKey).short}) ocupa su cupo.`; }
  else if(D){ extra=D; if(dKey!=null && dPos===2) exclude=dKey; note=`Cupo de campeón vigente: ${fname(D)}.`; }
  const pool = keys.filter(k=>k!==exclude).map(k=>st(k)[2]).filter(id=> id && id!==extra);
  const need = 16 - top2.length - (extra?1:0);
  const wcs = bestOf(pool, s).slice(0, need);
  const out=[...top2]; if(extra) out.push(extra); out.push(...wcs);
  return {ids:out, note:`Top 2 de cada liga. ${note} Comodines (mejores terceros): ${wcs.map(fname).join(', ')}.`, wildcards:wcs};
}
// el hype es de todas las FMS: cada evento reparte la mitad de lo que gana entre las demás ligas activas
export function fmsHypeShare(s, key, gain){ const others=s.activeKeys.filter(k=>k!==key && s.leagues[k] && !s.leagues[k].finished); if(!others.length || !gain) return;
  const g=gain*0.5/others.length; others.forEach(k=>{ s.leagues[k].hype=clamp(s.leagues[k].hype+g, 0, 100); }); }
// producir el Internacional: más grande cuanto más grande es la empresa
export function intlCost(){ return Math.round((40000 + 12000*state.company.stars)*(isPandemic()?PAND_PROD:1)*mundo.produccion(INTL.key)); }
export function runIntl(s, d){
  econMode();
  s.lastFmsDay=d; fmsHypeShare(s, INTL.key, 6);
  const stars=state.company.stars;
  const q = s.intl.order ? {ids:s.intl.qualifiers, note:s.intl.note} : intlQualifiers(s);
  if(!s.intl.spkDone) intlSpkAuto(s);
  const sb=sedeBonus(s.intl.sede), slv=spkLv(INTL.key); ponerSpkBh(spkVal(INTL.key,'bhype'));
  if(!s.intl.judges || s.intl.judges.length<5) intlJdAuto(s); const IJ=s.intl.judges.map(jdBy);
  CF_KO=true; const ko=runKnockout(s.intl.order||koSpread(q.ids), id=>(sb?sb(id):0)+slv+djLv(INTL.key,id,false)+IJ.reduce((a,j)=>a+jdBiasKO(j,fby(id))*2.5,0), 1.8*0.4*(isPandemic()?1.1:1)*(1+0.08*stars)*(s.intl.lu? 1+s.intl.lu.delta/100 : 1)*(1+spkVal(INTL.key,'views'))*mundo.visitas(INTL.key)); ponerSpkBh(0); { const fin=ko.bracket.rounds[ko.bracket.rounds.length-1][0]; fin.views=Math.round(fin.views*1.15*1.5); }   // Inter -60%, final -40%
  CF_KO=false; s.intl.bracket=ko.bracket; uqViral(s, ko.bracket, 'fms', d);
  { const B=ko.bracket; const all=[...B.rounds.flat(), B.third]; const t=all.find(m=>m.trabado); if(t) uqPush(s, {day:d+1, type:'trabado', key:INTL.key, fid:t.trabado, rival: t.a===t.trabado?t.b:t.a, comp:INTL.name}); }
  { const B=ko.bracket; const chk=(m,ri,mi)=>{ if(!m||!m.result||!isRival(m.a,m.b)) return; const w=m.result.winner, l=m.result.loser; const sd=s.intl.sede;
      const loc=fby(w).country===sd && fby(l).country!==sd; if(loc || Math.random()<0.75) uqPush(s, {day:d+1, type:'rival', comp:'fms', key:INTL.key, ri, mi, a:m.a, b:m.b, w, v: loc?14:rint(0,13)}); };
    B.rounds.forEach((r,ri)=>r.forEach((m,mi)=>chk(m,ri,mi))); chk(B.third,'third',0); } uqLocalismo(s, q.ids, s.intl.sede, 'fms', d, ko.champion); s.intl.played=true; s.intl.qualifiers=q.ids; s.intl.note=q.note;
  s.intl.champion=ko.champion; s.intl.runnerUp=ko.runnerUp; s.intl.third=ko.third; s.intl.fourth=ko.fourth; try{ icGenerate(s); }catch(e){ console.error(e); }
  const avgH = s.activeKeys.reduce((a,k)=>a+s.leagues[k].hype,0)/s.activeKeys.length;
  const prime=isPrimeDay(s.year,d);
  const income=isPandemic() ? 0 : Math.round((40000 + avgFama(q.ids)*400) * (0.5 + avgH/100) * (1+0.12*stars) * (prime?1:WEEKDAY_TICKET) * TICKET_MULT * mundo.taquilla(INTL.key));
  const vb=ko.bracket.rounds.flat().concat([ko.bracket.third]);
  const views=vb.reduce((a,m)=>a+(m.views||0),0); const viewsIncome=Math.round(views*VIEW_RATE*(1+djVal(INTL.key,'ytmoney')));
  const hypeNote=finalHype(ko.champion, ko.runnerUp, true);
  const cost=intlCost();
  state.company.money += income+viewsIncome-cost; s.fin.income+=income+viewsIncome; s.fin.views=(s.fin.views||0)+viewsIncome; s.fin.production+=cost; s.intl.income=income+viewsIncome;
  mundo.alCobrar(INTL.key, {taquilla:income, patrocinio:0, produccion:cost});
  const rep=25 + Math.round(avgH/10); state.company.reputation+=rep;
  addLog(s, d, `🌎 <b>${fname(s.intl.champion)}</b> gana el ${INTL.name}${s.intl.sede?' en '+s.intl.sede:''} ante ${fname(s.intl.runnerUp)}. Taquilla ${moneyK(income)}, ${fmtViews(views)} visitas (${moneyK(viewsIncome)}), +${rep} rep.${hypeNote}`, 'gold');
}
export function monthEnd(s, m){
  // leyendas que llevan mucho sin batallar: la gente las echa de menos
  const now=s.year*366+dateToDay(s.year,m+1,0);
  state.freestylers.forEach(f=>{ if(!f.legend) return; if(f.lastB==null) f.lastB=now-30; const idle=now-f.lastB; if(idle>=90) addHype(f.id, idle>=180?2:1); });
  const months=monthsWithEvents(s);
  if(!months.has(m)){
    const pen = 8 + 2*state.company.stars;
    state.company.reputation = Math.max(0, state.company.reputation - pen);
    s.activeKeys.forEach(k=>{ const L=s.leagues[k]; if(!L.finished) L.hype=clamp(L.hype-4,0,100); });
    addLog(s, dateToDay(s.year,m+1,0), `Mes vacío en ${MESES[m].toLowerCase()}: la competencia se queda con tu público (−${pen} rep).`, 'bad');
  }
}
export function simulateDay(auto){ econMode();
  const s=cur(); if(s.phase!=='live') return null;
  const d=s.day, y=s.year, diy=daysInYear(y);
  if(!s.uqInit){ s.uqInit=true; uqSeasonStart(s); }
  // eventos únicos pendientes
  const uq=(s.uq||[]).find(x=>!x.done && x.day<=d);
  if(uq){ if(!uq.applied){ uq.applied=true; uqApply(s, uq); } if(auto) uqAuto(s, uq); else if(!uq.done || uq.show) return {pause:'uq', uq}; }
  for(const k of s.activeKeys){ const L=s.leagues[k]; if(L && L.pendingRep && L.pendingRep.length){ if(auto) uqAutoReplace(s,k); else return {pause:'replace', key:k}; } }
  const st=(s.streams||[]).find(x=>!x.done && x.day===d);
  if(st){ applyStream(s, st); if(!auto) return {pause:'stream', st}; }
  // exhibiciones: 7 días después, la comunidad opina
  const xe=(s.exEvents||[]).find(x=>!x.done && x.day<=d);
  if(xe){ applyExhibEvent(s, xe); if(!auto) return {pause:'exhib', xe}; }
  if(rbNeedsVote(s,d)) return {pause:'vote'};
  // revelación del line up: 15 días antes de la J1 de cada liga
  for(const k of s.activeKeys){ const L=s.leagues[k]; if(!L || L.finished || L.played>0 || (L.lu && L.lu.shown)) continue;
    const nd=L.dates.slice().sort((a,b)=>a-b)[0]; if(nd==null || d<nd-LU_DAYS) continue;
    if(!L.lu){ luGenerate(s, k); azukyCheck(s, k, d); }
    if(auto) L.lu.shown=true; else return {pause:'lineup', key:k}; }
  if(s.intlEnabled && s.intl.date!=null && !s.intl.played && !s.intl.jdDone && (d>=s.intl.date-15 || natKeys(s).every(k=>s.leagues[k].finished))){
    if(auto || intlJdCands(s).length<=5) intlJdAuto(s); else return {pause:'ijud'}; }
  if(s.intlEnabled && s.intl.date!=null && !s.intl.played && !(s.intl.lu && s.intl.lu.shown) && natKeys(s).every(k=>s.leagues[k].finished)){
    if(!s.intl.lu) luGenerate(s, INTL.key);
    if(auto) s.intl.lu.shown=true; else return {pause:'lineup', key:INTL.key}; }
  if(s.intlEnabled && s.intl.date!=null && !s.intl.played && s.intl.lu && s.intl.lu.shown && !s.intl.spkDone && natKeys(s).every(k=>s.leagues[k].finished)){
    if(auto || !intlSpkCands(s).length) intlSpkAuto(s); else return {pause:'ispk'}; }
  // los cruces de cada jornada tienen que estar elegidos 10 días antes
  for(const k of s.activeKeys){ const L=s.leagues[k]; if(!L || L.finished || !L.manual || L.confirmed[L.played]) continue;
    const nd=L.dates.slice().sort((a,b)=>a-b)[L.played]; if(nd!=null && d>=nd-PAIR_DEADLINE) return {pause:true, key:k, j:L.played+1, day:nd}; }
  // al día siguiente del límite de cruces: los enfrentamientos se hacen oficiales en redes
  for(const k of s.activeKeys){ const L=s.leagues[k]; if(!L || L.finished || !L.confirmed[L.played]) continue; const j=L.played;
    const nd=L.dates.slice().sort((a,b)=>a-b)[j]; if(nd==null || d<nd-PAIR_DEADLINE+1 || d>=nd || (L.pv && L.pv[j] && L.pv[j].shown)) continue;
    if(!L.pv || !L.pv[j]) pvGenerate(s, k, j);
    if(auto) L.pv[j].shown=true; else return {pause:'pairs', key:k, j}; }
  // 3 días antes de cada jornada: un 3% de que alguien enferme
  for(const k of s.activeKeys){ const L=s.leagues[k]; if(!L || L.finished || isWS(k) || L.played>=nJ(k)-1) continue; if(!L.illChk) L.illChk={};
    const nd=L.dates.slice().sort((a,b)=>a-b)[L.played]; if(nd==null || d<nd-3 || L.illChk[L.played]) continue; L.illChk[L.played]=true;
    const round=L.rounds[L.played]; if(!round || round.some(x=>x.postponed) || Math.random()>=0.03) continue;
    const epIds=new Set(round.filter(m=>m.ep).map(m=>m.a)); const opts=[]; round.forEach((m,mi)=>{ if(m.ep) return; [m.a,m.b].forEach(id=>{ if(!epIds.has(id)) opts.push([mi,id]); }); }); if(!opts.length) continue;
    const [mi,fid]=opts[Math.floor(Math.random()*opts.length)];
    const u=uqPush(s, {day:d, type:'unavail', key:k, j:L.played, mi, fid, jday:nd, why:'se ha puesto enfermo'}); u.applied=true; uqApply(s,u); if(auto) uqAuto(s,u); else return {pause:'uq', uq:u}; }
  // 9, 5 y 1 días antes de cada jornada: ¿falla alguien?
  for(const k of s.activeKeys){ const L=s.leagues[k]; if(!L || L.finished || isWS(k) || L.played>=nJ(k)-1) continue; if(!L.uaChk) L.uaChk={};
    const nd=L.dates.slice().sort((a,b)=>a-b)[L.played]; if(nd==null) continue;
    for(const lead of [9,5,1]){ const ck = lead===5 ? L.played : L.played+'_'+lead;
      if(d<nd-lead || L.uaChk[ck]) continue;
      L.uaChk[ck]=true; uqCheckUnavailable(s, L, nd, lead);
      if(lead===5 && Math.random()<0.05) uqPush(s, {day:d, type:'factoria', key:k, j:L.played});
      const u=(s.uq||[]).find(x=>!x.done && x.day<=d); if(u){ u.applied=true; uqApply(s,u); if(auto) uqAuto(s,u); else return {pause:'uq', uq:u}; } } }
  // el día antes de cada jornada de FMS México: Azuky en Ecatepec
  { const L=s.leagues.fms_mexico; if(L && s.activeKeys.includes('fms_mexico') && !L.finished){ const nd=L.dates.slice().sort((a,b)=>a-b)[L.played];
      if(nd!=null && d>=nd-1 && d<nd && !(L.azChk && L.azChk[L.played])){ if(!L.azChk) L.azChk={}; L.azChk[L.played]=true; azEcatCheck(s, L, d);
        const u=(s.uq||[]).find(x=>!x.done && x.day<=d); if(u){ u.applied=true; uqApply(s,u); if(auto) uqAuto(s,u); else return {pause:'uq', uq:u}; } } } }
  const u0=underByDay(s)[d];
  if(u0 && !u0.presented){ if(auto || s.skipUnder) u0.presented=true; else return {pause:'under', key:u0.key, day:d}; }
  const rb0=rbByDay(s)[d];
  if(rb0 && !rbEvent(s,rb0.key).presented){ if(auto) rbEvent(s,rb0.key).presented=true; else return {pause:'rb', key:rb0.key}; }
  { const fk=fuByDay(s)[d]; if(fk){ const L=s.leagues[fk]; if(!L.fu) L.fu={}; if(!L.fu.played && !L.fu.presented){ if(auto) L.fu.presented=true; else return {pause:'fu', key:fk}; } } }
  const ev0=eventsByDay(s)[d];
  if(ev0 && ev0.key!==INTL.key){ const L0=s.leagues[ev0.key]; if(L0.manual && !L0.confirmed[L0.played]) return {pause:true, ...ev0};
    if(!L0.shown) L0.shown={}; if(!L0.shown[L0.played]){ if(auto) L0.shown[L0.played]=true; else return {pause:'fms', key:ev0.key}; } }
  if(ev0 && ev0.key===INTL.key && !s.intl.presented){ if(auto) s.intl.presented=true; else return {pause:'rb', key:INTL.key}; }
  s.activeKeys.forEach(k=>{
    const L=s.leagues[k]; if(L.finished) return;
    L.hype = clamp(L.hype - decayRate(d - lastFmsDay(s) - spkVal(k,'gap')), 3, 100);
  });
  const ev=eventsByDay(s)[d];
  if(ev){ if(ev.key===INTL.key) runIntl(s,d); else runLeagueJornada(s, s.leagues[ev.key], d); }
  const rev=rbByDay(s)[d];
  if(rev){ if(rev.key===RB_INT.key) runRBInter(s,d); else runRBEvent(s, rbEvent(s,rev.key), d); }
  const uev=underByDay(s)[d]; if(uev && !uev.played){ runUnder(s, uev, d); if(s.skipUnder && !auto && uev.played && ascOf(s).mode==='rank' && ascGainRows(s,uev).length){ s.ascPop={key:uev.key, day:uev.day}; } else if(s.skipUnder && !auto && uev.played){ const nm=udef(uev.key).name+(uev.n?' #'+uev.n:''); setTimeout(()=>pantalla.toast(uev.battles ? `🟢 ${nm}: ganan ${uev.battles.map(m=>fname(m.result.winner)).join(', ')}.` : `🟢 ${fname(uev.champion)} gana la ${nm}.`), 80); } }
  { const fk=fuByDay(s)[d]; if(fk && !(s.leagues[fk].fu&&s.leagues[fk].fu.played)) runFMSUnder(s, fk, d); }
  if(d===diy-1 || monthOf(y,d+1)!==monthOf(y,d)) monthEnd(s, monthOf(y,d));
  s.day++;
  mundo.alPasarDia(s, d);
  if(s.day>=diy){ endSeason(s); mundo.alCerrarTemporada(s); }
  return ev||rev||null;
}
export var WIN_LV_LOW=0.4, WIN_LV_HIGH=0.12;   // nivel por batalla de liga ganada (al cerrar la temporada)
export function endSeason(s){
  salaryRaise(s);
  try{ ascResolveEnd(s); }catch(e){ console.error(e); }
  s.phase='done';
  const avgH = s.activeKeys.reduce((a,k)=>a+s.leagues[k].hype,0)/Math.max(1,s.activeKeys.length);
  const bonus=Math.round(avgH/5);
  state.company.reputation += bonus;
  const before=state.company.stars;
  state.company.stars = Math.min(5, before+1);   // una estrella por temporada completada
  let starWhy=null;
  if(isPandemic()){ const net=s.fin.income-s.fin.salaries-s.fin.production, spent=s.fin.salaries+s.fin.production;   // Pandemia: las estrellas hay que ganárselas
    if(net>=-PAND_TOL*spent && avgH>=PAND_HYPE) { state.company.stars=Math.min(5, before+1); starWhy='up'; }
    else if(net < -PAND_BIGLOSS*spent){ state.company.stars=Math.max(0, before-1); starWhy='bigloss'; }
    else { state.company.stars=before; starWhy = net<-PAND_TOL*spent ? 'loss' : 'hype'; } }
  if(state.company.mode==='sandbox') state.company.stars=5;
  if(state.company.stars>before){ const offers=sponsorOffers(state.company.stars, 3+state.company.stars); s.newSponsorOffers=offers.length; }
  // evolución de freestylers
  const signed=new Set(s.activeKeys.flatMap(k=>s.leagues[k].competitors));
  state.freestylers.forEach(f=>{
    f.nivel = Math.round(clamp(f.nivel + rnd(-3,4), 35, 97));
    if(!signed.has(f.id)) f.fama = Math.round(clamp(f.fama - 1, 5, 99));
  });
  // batallas de liga ganadas: los de menos de 80 de nivel suben bastante más que los que ya están arriba
  { const wins={}; s.activeKeys.forEach(k=>{ (s.leagues[k].rounds||[]).flat().forEach(m=>{ if(m && m.b && !m.ep && m.result && m.result.winner) wins[m.result.winner]=(wins[m.result.winner]||0)+1; }); });
    Object.entries(wins).forEach(([id,w])=>{ const f=fby(id); if(!f) return; const g=Math.round(w*(f.nivel<80 ? WIN_LV_LOW : WIN_LV_HIGH)); if(g) f.nivel=Math.round(clamp(f.nivel+g, 35, 97)); }); }
  s.activeKeys.forEach(k=>{
    const st=s.leagues[k].finalStandings;
    st.forEach((id,i)=>{ const f=fby(id); const delta = i===0?8:(i<3?4:(i>=st.length-2 && !isWS(k)?-3:1)); f.fama=Math.round(clamp(f.fama+delta,5,99)); });
  });
  if(s.intl.champion){ const f=fby(s.intl.champion); f.fama=Math.round(clamp(f.fama+12,5,99)); }
  s.summary = {
    bonus, avgHype:Math.round(avgH), starsBefore:before, starsAfter:state.company.stars, starWhy,
    repDelta: state.company.reputation - s.repStart,
    income:s.fin.income, views:s.fin.views||0, sponsors:s.fin.sponsors||0, salaries:s.fin.salaries, production:s.fin.production,
    emptyMonths: 12 - monthsWithEvents(s).size
  };
  if(!isSandbox() && state.company.money<0){ state.company.lost=s.year; s.summary.lost=true; addLog(s, daysInYear(s.year)-1, `💀 Terminas la temporada ${s.year} con ${money(state.company.money)}: la empresa quiebra y pierdes la partida.`, 'bad'); }
  else if(!isSandbox()){ const need=minLineupCost(s); if(state.company.money<need){ state.company.lost=s.year; s.summary.lost=true; s.summary.noLU=need;
    addLog(s, daysInYear(s.year)-1, `💀 Terminas la temporada ${s.year} con ${money(state.company.money)}: no te llega ni para el line up más barato (${money(need)}). Bancarrota.`, 'bad'); } }
  addLog(s, daysInYear(s.year)-1, `Fin de la temporada ${s.year}. ${state.company.stars>before?'Subes a '+state.company.stars+'★.':(state.company.stars<before?'Bajas a '+state.company.stars+'★.':'Te mantienes en '+state.company.stars+'★.')}`, 'gold');
}
export function nextSeason(){
  const prev=cur(); if(prev.phase!=='done') return; if(state.company.lost){ pantalla.showBankrupt(); return; }
  state.seasons.slice(0,-1).forEach(o=>{ Object.values(o.leagues||{}).forEach(L=>(L.rounds||[]).flat().forEach(m=>{ if(m.d){ battlePTB(m); delete m.d.s; } })); });
  state.seasons.slice(0,-1).forEach(o=>{ Object.values(o.leagues||{}).forEach(L=>{ if(L.lu) delete L.lu.tweets; delete L.pv; if(L.champTw) delete L.champTw.tweets; }); if(o.intl && o.intl.lu) delete o.intl.lu.tweets; });   // los tuits de temporadas pasadas no se guardan
  mundo.alCambiarDeAnio(prev);
  state.seasons.push(newSeason(prev)); state.ui.calMonth=null;
  { const ns=cur(); ns.activeKeys.forEach(k=>preselectRoster(ns,k)); natKeys(ns).forEach(k=>ascSetup(ns,k)); if(ns.activeKeys.includes(WS.key)){ const c=spState(); if(c.wsPool.length<3) sponsorOffers(state.company.stars||5, 3-c.wsPool.length, false, true); } }
  Object.keys(state.ui).filter(x=>/^(jnav_|exA_|exB_|exQ_|draft_|wsd_|venJ_)/.test(x)).forEach(x=>delete state.ui[x]);
  { const c=state.company; if(!c.tut) c.tut={};
    if(prev.starsStart>=5 && !c.sbxWon && c.mode!=='sandbox'){ c.sbxWon=true; c.tut.inf=true; state.ui.sbxNew=!sandboxUnlocked(); unlockSandbox(); state.ui.pendingTut='sbx'; }
    else if(false){ c.infinite=true; c.tut.inf=true; state.ui.pendingTut='inf'; if(c.mode!=='sandbox'){ state.ui.sbxNew=!sandboxUnlocked(); unlockSandbox(); } }
    else if(c.stars>=1 && !c.tut.s2){ c.tut.s2=true; state.ui.pendingTut='s2'; }
    else if(c.stars>=3 && !c.tut.intl){ c.tut.intl=true; state.ui.pendingTut='intl'; } }
  mundo.alEmpezarTemporada(cur());
  if(state.seasons.length===2){ const c=spState(); if(c.sponsorPool.length<3) sponsorOffers(state.company.stars||0, 3-c.sponsorPool.length); }
  pantalla.closeModal(); pantalla.goto('dashboard');
  if(state.ui.pendingTut){ const t=state.ui.pendingTut; state.ui.pendingTut=null; setTimeout(()=>pantalla.showTutorial(t), 120); }
}
