import { fuByDay, fuDef, fuOn } from '../competiciones/ascenso.js'
import { RB_INT, rbByDay, rbEventsList, rbOn, rbdef } from '../competiciones/red-bull.js'
import { udef, underByDay } from '../competiciones/under.js'
import {
  GAP_OK, GAP_WARN, INTL, JORNADAS, WS, WS_JORNADAS, decayRate, isWS, ldef, natKeys,
  wsRange,
} from '../datos/constantes.js'
import { LU_RESERVED } from '../datos/textos/twiteros.js'
import { cur, state } from '../nucleo/estado.js'
import { dateToDay, dayToDate, daysInYear, monthOf } from '../nucleo/fechas.js'
import { pantalla } from '../nucleo/puente.js'
import { PAIR_DEADLINE } from './batallas-fms.js'
import { lgSize, nJ } from './ligas.js'

/* =========================================================================
   EVENTOS / CALENDARIO
========================================================================= */
export function seasonEvents(s){
  const evs=[];
  s.activeKeys.forEach(k=>{
    const L=s.leagues[k]; if(!L) return;
    L.dates.slice().sort((a,b)=>a-b).forEach((d,i)=> evs.push({day:d, key:k, j:i+1}));
  });
  if(s.intlEnabled && s.intl.date!=null) evs.push({day:s.intl.date, key:INTL.key, j:null});
  return evs.sort((a,b)=>a.day-b.day);
}
export function eventsByDay(s){ const m={}; seasonEvents(s).forEach(e=> m[e.day]=e); return m; }
export function monthsWithEvents(s){ const set=new Set(); seasonEvents(s).forEach(e=> set.add(monthOf(s.year,e.day))); Object.keys(fuByDay(s)).forEach(d=>set.add(monthOf(s.year,+d))); return set; }
export function fmsDays(s){ const ds=s.activeKeys.flatMap(k=>s.leagues[k]?s.leagues[k].dates:[]); if(s.intlEnabled && s.intl.date!=null) ds.push(s.intl.date); return ds.sort((a,b)=>a-b); }
export function gapsFor(s, key){
  const ds = key ? s.leagues[key].dates.slice().sort((a,b)=>a-b) : fmsDays(s);
  const gaps=[]; let last=-14;
  ds.forEach(d=>{ gaps.push(d-last); last=d; });
  return gaps;
}
export function gapClass(g){ return g<=GAP_OK ? 'g' : (g<=GAP_WARN ? 'y' : 'r'); }
export function lastFmsDay(s){ if(s.lastFmsDay!=null) return s.lastFmsDay; return Math.max(-14, ...s.activeKeys.map(k=>s.leagues[k].lastEventDay!=null?s.leagues[k].lastEventDay:-14)); }
export function projectedHypeLoss(s, key){
  return gapsFor(s,key).reduce((acc,g)=>{ let loss=0; for(let x=1;x<=g;x++) loss+=decayRate(x); return acc+loss; },0);
}
export function rostersComplete(s){ return s.activeKeys.length>0 && s.activeKeys.every(k=> s.leagues[k] && s.leagues[k].competitors.length===lgSize(k,s)); }
export function lastNationalDay(s){ return Math.max(-1, ...natKeys(s).flatMap(k=> s.leagues[k] ? s.leagues[k].dates : [])); }
export function clearSchedule(){
  const s=cur(); s.activeKeys.forEach(k=>{ s.leagues[k].dates=[]; delete s.leagues[k].fuDate; }); s.intl.date=null; pantalla.render();
}
/* ---- automatizador de calendario ----
   1 jornada por mes y liga (nunca 2 de la misma liga en un mes), las ligas arrancan escalonadas,
   la World Series entera en un mes a mitad de temporada (sin nacionales ese mes) y el Internacional al final. */
export function autoCalendar(){
  const s=cur(); if(s.phase!=='pre') return;
  if(!rostersComplete(s)){ pantalla.toast('Primero completa los fichajes de todas las ligas.'); return; }
  const y=s.year, diy=daysInYear(y);
  s.activeKeys.forEach(k=>{ s.leagues[k].dates=[]; delete s.leagues[k].fuDate; }); s.intl.date=null;
  const busy=new Set([...rbEventsList(s).map(e=>e.day), ...(s.under||[]).map(e=>e.day)]); if(rbOn(s) && s.rb.inter && s.rb.inter.voteDay!=null) busy.add(s.rb.inter.voteDay);
  const used=new Set();
  const mStart=m=>Math.max(dateToDay(y,m,1), LU_RESERVED), mEnd=m=> m===11 ? diy-1 : dateToDay(y,m+1,1)-1;
  const wkend=d=>{ const w=dayToDate(y,d).getUTCDay(); return w===5||w===6||w===0; };
  const capEnd = diy-1 - (fuOn(s) ? 10 : 0) - (s.intlEnabled ? 8 : 0);   // con FMS Under y/o Internacional se deja hueco al final de la temporada
  const free=(d,key)=> d>=LU_RESERVED && d<diy && !busy.has(d) && !used.has(d) && !(key && !isWS(key) && d>capEnd) && !(key && s.leagues[key].dates.some(x=>Math.abs(x-d)<=1));
  // el día libre más cercano al objetivo dentro del mes (mejor viernes a domingo)
  const pick=(target, a, b, key)=>{ let best=null, bs=1e9;
    for(let d=a; d<=b; d++){ if(!free(d,key)) continue; const sc=Math.abs(d-target)+(wkend(d)?0:5); if(sc<bs){ bs=sc; best=d; } } return best; };
  const nat=natKeys(s); const hasWS=s.activeKeys.includes(WS.key); const intl=!!s.intlEnabled;
  const wsMonth = hasWS ? 5 : -1;   // junio: mitad de temporada
  // World Series: 5 fechas en su mes (entre su J1 y su J5 no puede haber nacionales)
  if(hasWS){ const a=mStart(wsMonth), b=mEnd(wsMonth)-6, W=s.leagues[WS.key]; const step=(b-a)/WS_JORNADAS;
    for(let j=0;j<WS_JORNADAS;j++){ const d=pick(Math.round(a+step*(j+0.5)), a, b, WS.key); if(d!=null){ W.dates.push(d); used.add(d); } } }
  // nacionales: repartidas de forma continua por todo el año (desde enero), saltándose la World Series y dejando hueco al final
  // para la FMS Under y el Internacional. Cada liga, desfasada un poco respecto a las demás.
  const r=wsRange(s); const endNat = intl ? Math.min(capEnd, dateToDay(y,11,1)-1-(fuOn(s)?10:0)) : capEnd;
  const line=[]; for(let d=LU_RESERVED; d<=endNat; d++){ if(r && d>=r[0]-1 && d<=r[1]+1) continue; line.push(d); }
  const NJ=nat.length?nJ(nat[0]):JORNADAS; const T=line.length; const slot=T/NJ;
  for(let j=0;j<NJ;j++) nat.forEach((k,i)=>{ const pos=Math.min(T-1, Math.floor((j+(i+0.5)/nat.length)*slot)); const target=line[pos];
    const lo=line[Math.max(0, Math.floor(j*slot))], hi=line[Math.min(T-1, Math.ceil((j+1)*slot)-1)];
    let d=pick(target, lo, hi, k); if(d!=null && r && d>=r[0] && d<=r[1]) d=null; if(d!=null){ s.leagues[k].dates.push(d); used.add(d); } });
  // si algo no cupo en su hueco (muy raro): el día libre más alejado de las demás jornadas de esa liga
  nat.forEach(k=>{ const L=s.leagues[k]; let guard=0; while(L.dates.length<nJ(k) && guard++<40){ let best=null, bs=-1;
      for(const x of line){ if(!free(x,k)) continue; const g=L.dates.length ? Math.min(...L.dates.map(q=>Math.abs(q-x))) : 999; const sc=g*2+(wkend(x)?1:0); if(sc>bs){ bs=sc; best=x; } }
      if(best==null){ const last=Math.max(LU_RESERVED, ...L.dates); for(let x=last+2; x<diy; x++){ if(r && x>=r[0] && x<=r[1]) continue; if(free(x,k)){ best=x; break; } } }
      if(best==null) break; L.dates.push(best); used.add(best); } });
  // FMS Under: unos días después de la última jornada de cada liga
  if(fuOn(s)) nat.forEach(k=>{ const L=s.leagues[k]; if(!L.dates.length) return; const last=Math.max(...L.dates); let d=null;
    for(const [t,a,b] of [[last+7,last+3,last+40],[last+3,last+2,diy-1],[last+2,last+1,diy-1]]){ d=pick(t, a, Math.min(diy-1,b), null); if(d!=null) break; }
    if(d!=null){ L.fuDate=d; used.add(d); } });
  // Internacional: después de la última nacional
  if(intl){ const ln=Math.max(lastNationalDay(s), ...nat.map(k=>s.leagues[k].fuDate!=null?s.leagues[k].fuDate:-1)); const d=pick(Math.max(ln+10, dateToDay(y,11,1)+12), ln+1, diy-1, null); s.intl.date=d; }
  const miss=s.activeKeys.filter(k=>s.leagues[k].dates.length<nJ(k) || (fuOn(s) && !isWS(k) && s.leagues[k].fuDate==null)); if(intl && s.intl.date==null) miss.push(INTL.key);
  state.ui.calMonth=0; state.ui.calTool=s.activeKeys[0];
  pantalla.toast(miss.length ? `No han cabido todas las fechas de ${miss.map(k=>ldef(k).short||ldef(k).name).join(', ')}: complétalas a mano.` : 'Calendario completo'+(hasWS?', World Series a mitad de temporada':'')+(fuOn(s)?', FMS Under al final de cada liga':'')+(intl?' e Internacional al final.':'.'));
  pantalla.render();
}
export function nextStopDay(s, mode){
  const diy=daysInYear(s.year); const d0=s.day;
  if(mode==='year'){ const v=rbOn(s)&&!s.rb.inter.voted ? s.rb.inter.voteDay : null; return (v!=null && v>=d0) ? v : diy-1; }
  const days=[...seasonEvents(s).map(e=>e.day), ...Object.keys(fuByDay(s)).map(Number), ...rbEventsList(s).map(e=>e.day), ...((s.streams||[]).filter(x=>!x.done).map(x=>x.day)), ...((s.exEvents||[]).filter(x=>!x.done).map(x=>x.day)), ...((s.uq||[]).filter(x=>!x.done).map(x=>x.day)), ...(s.skipUnder?[]:(s.under||[]).filter(x=>!x.played).map(x=>x.day))];
  if(!s.uqInit) days.push(d0);
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; if(!L||L.finished||isWS(k)||L.played>=nJ(k)-1||(L.uaChk&&L.uaChk[L.played])) return; const nd=L.dates.slice().sort((a,b)=>a-b)[L.played]; if(nd!=null) days.push(Math.max(d0, nd-5)); });
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; if(!L||L.finished||!L.manual||L.confirmed[L.played]) return; const nd=L.dates.slice().sort((a,b)=>a-b)[L.played]; if(nd!=null) days.push(Math.max(d0, nd-PAIR_DEADLINE)); });
  if(rbOn(s)&&!s.rb.inter.voted) days.push(s.rb.inter.voteDay);
  const fut=days.filter(d=>d>=d0); return fut.length? Math.min(...fut) : diy-1;
}
export function dayEventInfo(s, d){
  const e=eventsByDay(s)[d]; if(e) return {cls:'fms', color:ldef(e.key).badge, label:e.key===INTL.key?'INTL':ldef(e.key).short+' J'+e.j};
  const r=rbByDay(s)[d]; if(r) return {cls:'rb'+(r.key===RB_INT.key?' int':''), color:null, label:'RB '+rbdef(r.key).short};
  if(rbOn(s) && d===s.rb.inter.voteDay) return {cls:'vote', color:null, label:'Votación'};
  const u=underByDay(s)[d]; if(u) return {cls:'under', color:udef(u.key).color, label:udef(u.key).short};
  const fk=fuByDay(s)[d]; if(fk) return {cls:'fms', color:ldef(fk).badge, label:fuDef(fk).name};
  return null;
}
