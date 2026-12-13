import { addFama } from '../competiciones/red-bull.js'
import { ldef, nrm } from '../datos/constantes.js'
import { clamp } from '../datos/generador-freestylers.js'
import { STREAMERS, STREAM_CHANCE } from '../datos/streamers.js'
import { contractCost } from '../economia/contratos.js'
import { fxVal, leagueHasFx } from '../economia/patrocinadores.js'
import { UQ_REFUSE, exOfferActive, exOfferRestore, exOfferUse, refuseMsg, uqExhibRefuses } from './unicos.js'
import { exNoPair, exNoPairMsg } from './whatsapp.js'
import { cur, fby, fname, state } from '../nucleo/estado.js'
import { money, moneyK } from '../nucleo/fechas.js'
import { mundo } from '../nucleo/ganchos.js'
import { isForeignTo, isPandemic } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { VIEW_RATE } from '../simulacion/batallas-fms.js'
import { signedLeagueOf } from '../simulacion/pretemporada.js'
import { addHype, addLog } from '../simulacion/simulacion.js'
import { djVal } from '../staff/djs.js'
import { isSpeakerId } from '../staff/hosts.js'
import { isJudgeId, jdList } from '../staff/jurados.js'

/* ---------- exhibiciones ---------- */
export function exViewMult(m){ return ((fby(m.a).fama<80 || fby(m.b).fama<80) ? 0.5 : 0.7) * 0.75; }   // con el 0,8 de la liga: un 40% menos que antes
export const EXH_UNKNOWN=60, EXH_FAMOUS=80;   // fama por debajo = desconocido · fama desde = con bastante fama
export function exhibCost(f, key){ const y=cur()&&cur().year; const disc=(exOfferActive(f,y) && UQ_REFUSE[f.name]) ? (UQ_REFUSE[f.name].exDisc||0) : 0; return Math.max(100, Math.round(contractCost(f,key)*0.025*(1-disc)*(1-fxVal(key,'exfee'))/100)*100); }
export function exhibBusy(s){ const set=new Set(); s.activeKeys.forEach(k=>{ const L=s.leagues[k]; Object.entries(L.exhib||{}).forEach(([j,x])=>{ if(+j>=L.played){ set.add(x.a); set.add(x.b); } }); }); return set; }
export function isJudgeOf(s, id, key){ const f=fby(id); return !!(f && key && jdList(s,key).some(n=>nrm(n)===nrm(f.name))); }   // es jurado de ESA liga
export function exhibEligible(s, key){ const busy=exhibBusy(s); const own=new Set(key&&s.leagues[key]?s.leagues[key].competitors:[]); const pf=isPandemic() && key; return state.freestylers.filter(f=>!own.has(f.id) && !busy.has(f.id) && !(pf && isForeignTo(key,f)) && !(key ? isJudgeOf(s,f.id,key) : isJudgeId(s,f.id)) && !isSpeakerId(s,f.id)); }
export function exPick(key, id){ const a='exA_'+key, b='exB_'+key;
  if(state.ui[a]===id) delete state.ui[a]; else if(state.ui[b]===id) delete state.ui[b]; else if(!state.ui[a]) state.ui[a]=id; else state.ui[b]=id; pantalla.render(); }
export function organizeExhib(key){
  const s=cur(); const L=s.leagues[key]; const a=state.ui['exA_'+key], b=state.ui['exB_'+key];
  if(!a||!b||a===b) return; const el=new Set(exhibEligible(s, key).map(f=>f.id)); if(!el.has(a)||!el.has(b)){ pantalla.toast('Alguno de los dos ya no está disponible.'); return; }
  if(exNoPair(a,b)){ pantalla.toast(exNoPairMsg(a,b)); return; }
  if(isPandemic() && [a,b].some(id=>isForeignTo(key,fby(id)))){ pantalla.toast('En Pandemia no se puede viajar: las exhibiciones son solo con competidores del país de la liga.'); return; }
  for(const id of [a,b]){ if(uqExhibRefuses(s, fby(id))){ pantalla.toast(refuseMsg(fby(id),'hacer una exhibición')); return; } }
  const cost=exhibCost(fby(a),key)+exhibCost(fby(b),key);
  if(state.company.money<cost){ pantalla.toast(`No te llega: la exhibición cuesta ${money(cost)}.`); return; }
  if(!L.exhib) L.exhib={}; L.exhib[L.played]={a,b,cost, used:exOfferUse([fby(a),fby(b)])};
  state.company.money-=cost; s.fin.salaries+=cost; delete state.ui['exA_'+key]; delete state.ui['exB_'+key];
  pantalla.toast(`Exhibición cerrada: ${fname(a)} vs ${fname(b)} en la J${L.played+1}.`); pantalla.render();
}
export function cancelExhib(key){ const s=cur(); const L=s.leagues[key]; const ex=L.exhib&&L.exhib[L.played]; if(!ex||ex.m) return;
  state.company.money+=ex.cost; s.fin.salaries-=ex.cost; exOfferRestore(ex.used); delete L.exhib[L.played]; pantalla.render(); }
export function applyExhibEvent(s, xe){
  xe.done=true;
  // desconocido + alguien con bastante fama, y los dos la rompen: el desconocido se dispara (+6 de fama en vez de +2)
  const fs=xe.ids.map(fby); xe.fg=xe.ids.map((id,i)=>{ if(!xe.good[i]) return 0; const o=fs[1-i];
    return (xe.good[0] && xe.good[1] && fs[i] && o && fs[i].fama<EXH_UNKNOWN && o.fama>=EXH_FAMOUS) ? 6 : 2; });
  xe.ids.forEach((id,i)=>{ const f=fby(id); if(!f) return; const g=xe.good[i];
    addHype(id, g?12:-10); if(g) addFama(id,xe.fg[i]); else addFama(id,-2);
    if(!xe.lv) xe.lv=[]; xe.lv[i]=0; if(g && f.nivel<=80){ f.nivel=Math.min(99, f.nivel+3); xe.lv[i]=3; }   // gran exhibición: sube de nivel
    f.demand={year:s.year+1, good:g}; const lk=signedLeagueOf(s,id); if(!xe.lk) xe.lk=[]; xe.lk[i]=(lk && lk!==xe.key) ? lk : null; });
  addLog(s, xe.day, `🎤 ${xe.ep?'Extraplayer':'Exhibición'} de ${ldef(xe.key).short}: ${xe.ids.map((id,i)=>`${fname(id)} ${xe.good[i]?'convence a la comunidad':'no convence'}`).join(' · ')}.`, xe.good.some(Boolean)?'good':'bad');
}
export function scheduleStream(s, key, j, d){
  if(Math.random()>STREAM_CHANCE) return;
  const ks=Object.keys(STREAMERS); const who=ks[Math.floor(Math.random()*ks.length)];
  if(!s.streams) s.streams=[];
  const pg=Math.min(0.95, STREAMERS[who].pGood + fxVal(key,'stream') + mundo.streamer(who, key));
  s.streams.push({day:d+1, key, j, who, good:Math.random()<pg, done:false});
}
export function applyStream(s, st){
  const L=s.leagues[st.key]; st.done=true; st.shield=leagueHasFx(st.key,'shield');
  const exs=[L.exhib&&L.exhib[st.j], L.fexhib&&L.fexhib[st.j]].filter(x=>x&&x.m&&x.m.result);
  const round=[...exs.map(x=>x.m), ...L.rounds[st.j].filter(m=>m.result && !m.recup)];
  const absent=new Set(L.fexhib&&L.fexhib[st.j] ? [L.fexhib[st.j].missing] : []);
  const hIds=[...new Set([...L.competitors.filter(id=>!absent.has(id)), ...exs.flatMap(x=>[x.a,x.b])])];
  if(st.good){
    st.rows=round.map(m=>{ const before=m.views||0; m.views=Math.round(before*1.1); return [m.a,m.b,before,m.views]; });
    const extra=st.rows.reduce((a,r)=>a+(r[3]-r[2]),0); st.extra=Math.round(extra*VIEW_RATE);
    state.company.money+=st.extra; s.fin.income+=st.extra; s.fin.views=(s.fin.views||0)+st.extra; L.income+=st.extra;
    // y +10% de hype a toda la plantilla (mínimo +2 para que se note en los que tienen poco)
    st.hrows=hIds.map(id=>{ const f=fby(id); const before=f.hype||0; f.hype=Math.round(clamp(before+Math.max(before*0.1,2),1,99)*10)/10; return [id,before,f.hype]; });
    addLog(s, st.day, `📺 <b>${STREAMERS[st.who].name}</b> habló bien de la J${st.j+1} de ${ldef(st.key).name} en su stream: +10% visitas (+${moneyK(st.extra)}) y +10% de hype a la plantilla.`, 'good');
  } else {
    st.loss=Math.min(st.shield?0.05:0.10, djVal(st.key,'streamneg')||1);
    st.rows=hIds.map(id=>{ const f=fby(id); const before=f.hype||0; f.hype=Math.round(before*(1-st.loss)*10)/10; return [id,before,f.hype]; });
    addLog(s, st.day, `📺 <b>${STREAMERS[st.who].name}</b> habló mal de la J${st.j+1} de ${ldef(st.key).name} en su stream: −${Math.round(st.loss*100)}% de hype a toda la plantilla.`, 'bad');
  }
}
