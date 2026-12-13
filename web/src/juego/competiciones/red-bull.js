import { ascAwardRB } from './ascenso.js'
import { ldef } from '../datos/constantes.js'
import { STYLES, STYLE_PRESET, defaultStyle, fHome } from '../datos/estilos.js'
import { PRESET_LEGENDS, REAL_PRESET, clamp, randHype, rint, rnd } from '../datos/generador-freestylers.js'
import { uqPush, uqViral } from '../eventos/unicos.js'
import { RQ_RB_P, isTeamRQ } from '../eventos/whatsapp.js'
import { fsFlag } from '../nucleo/base-de-datos.js'
import { fsHasHistory, fsTransfer, replaceIdDeep } from '../nucleo/competidores-propios.js'
import { activo, cur, fby, fname, state, uid } from '../nucleo/estado.js'
import { dayToDate, daysInYear, fmtDay } from '../nucleo/fechas.js'
import { unlockSandbox } from '../nucleo/guardado.js'
import { presetPhoto } from '../nucleo/plantel.js'
import { pantalla } from '../nucleo/puente.js'
import { battleViews } from '../simulacion/batallas-fms.js'
import { seasonEvents } from '../simulacion/calendario.js'
import { shuffle } from '../simulacion/ligas.js'
import { addLog, finalHype, simulateBattle } from '../simulacion/simulacion.js'

/* =========================================================================
   RED BULL BATALLA (competencia externa, calendario automático)
========================================================================= */
export const RB_NATS = [
  {key:'rb_esp', name:'Red Bull España',        short:'ESP', countries:['España']},
  {key:'rb_arg', name:'Red Bull Argentina',     short:'ARG', countries:['Argentina']},
  {key:'rb_chi', name:'Red Bull Chile',         short:'CHI', countries:['Chile']},
  {key:'rb_mex', name:'Red Bull México',        short:'MEX', countries:['México']},
  {key:'rb_col', name:'Red Bull Colombia',      short:'COL', countries:['Colombia']},
  {key:'rb_per', name:'Red Bull Perú',          short:'PER', countries:['Perú']},
  {key:'rb_usa', name:'Red Bull EEUU',          short:'USA', countries:['EEUU','Canadá']},
  {key:'rb_sud', name:'Red Bull Sudamérica',    short:'SUD', countries:['Venezuela','Bolivia','Ecuador','Uruguay','Paraguay','Brasil','Sudamérica']},
  {key:'rb_cen', name:'Red Bull Centroamérica', short:'CEN', countries:['Centroamérica','Caribe','Cuba','Puerto Rico','República Dominicana','Panamá','Costa Rica','Guatemala','Honduras','El Salvador','Nicaragua']},
];
export const RB_PLZ = {key:'rb_plz', name:'Torneo de Plazas', short:'PLZ'};
export const RB_INT = {key:'rb_int', name:'Red Bull Internacional', short:'INT'};
export const RB_ALL = [...RB_NATS, RB_PLZ];
export function rbdef(k){ return k===RB_INT.key ? RB_INT : RB_ALL.find(x=>x.key===k); }
export function isRB(k){ return typeof k==='string' && k.startsWith('rb_'); }
export function rbOn(s){ return !!(s && s.rb && !s.rb.off); }
export function evName(k){ return isRB(k) ? rbdef(k).name : ldef(k).name; }
export const RB_PARTICIPATION = 0.6;            // prob. de que un freestyler apto se apunte esa temporada
export const RB_FIRST_PODIUM = ['Chuty','Aczino','Gazir'];
export const SEDES = ['España','Argentina','Perú','México','Chile','EEUU','Colombia','Venezuela'];
export const SEDE_W = {'EEUU':0.25, 'Venezuela':0.25};
export const LOCAL_BONUS = 6;                   // nivel extra del local en una Internacional
export const RB_POOL_TARGET = 26;               // mínimo de aptos por nacional (se rellena con freestylers de plaza)
export function quality(f){ return 0.6*f.nivel + 0.4*f.fama; }
/* ---- cantera real: quita los genéricos y añade los reales que falten ---- */
export const COUNTRY_FIX = {'Reverse':'EEUU','Switch':'Ecuador','Éxodo Lirical':'República Dominicana','SNK':'Costa Rica','Ritmodelia':'Guatemala','Zaki':'El Salvador','Aldahir':'Panamá'};
export function syncRealPool(){
  if(state.company && (state.company.dbv||0)<3){
    const fixes={'Azeta':[45,35],'Godlemon':[45,35],'Ortiz':[45,35]};
    state.freestylers.forEach(f=>{ if(STYLE_PRESET[f.name]) f.style=STYLE_PRESET[f.name]; if(fixes[f.name]){ f.nivel=fixes[f.name][0]; f.fama=fixes[f.name][1]; } if(f.name==='Yartzi') f.country='Puerto Rico'; });
    state.company.dbv=3; }
  if(state.company && (state.company.dbv||0)<4){   // ajustes de la actualización de competidores
    const sty={'Fusok':'Showman','Bigtamina':'Métrico','Destello':'Métrico','Esezeta':'Poético','Joqerr':'Coherencia'};
    state.freestylers.forEach(f=>{ if(sty[f.name]) f.style=sty[f.name]; if(f.name==='Azeta'||f.name==='Ortiz') f.nivel=50; if(f.name==='Cafú') f.country='Perú'; });
    state.company.dbv=4; }
  if(state.company && (state.company.dbv||0)<5){   // Xhavez y 99 pasan a Flow; JC Snake es peruano
    state.freestylers.forEach(f=>{ if(f.name==='Xhavez'||f.name==='99') f.style='Flow'; if(f.name==='JC Snake') f.country='Perú'; });
    state.company.dbv=5; }
  if(state.company && (state.company.dbv||0)<6){   // Kore es venezolana; Pirry es cubano (pero sigue compitiendo como español)
    state.freestylers.forEach(f=>{ if(f.name==='Kore') f.country='Venezuela'; if(f.name==='Pirry') f.country='Cuba'; });
    state.company.dbv=6; }
  if(state.company && (state.company.dbv||0)<7){   // pack de 100 competidores (los añade el bucle de abajo) + Airon sube
    state.freestylers.forEach(f=>{ if(f.name==='Airon' && !f.edited){ f.nivel=76; f.fama=77; } });
    state.company.dbv=7; }
  if(state.company && (state.company.dbv||0)<8){   // Intermitente estaba repetido: el oficial es Intermitente 46 (hereda su historial si lo tenía)
    const im=state.freestylers.find(f=>!f.custom && f.name==='Intermitente'), i46=state.freestylers.find(f=>!f.custom && f.name==='Intermitente 46');
    if(im){ if(!fsHasHistory(im.id)) state.freestylers=state.freestylers.filter(f=>f!==im);
      else if(i46 && !fsHasHistory(i46.id)){ fsTransfer(im, i46); state.freestylers=state.freestylers.filter(f=>f!==im); }
      else if(!i46){ im.name='Intermitente 46'; im.nivel=75; im.fama=67; im.style='Ingenio'; } }
    state.company.dbv=8; }
  if(state.company && (state.company.dbv||0)<9){   // YagamiDGT -> Yagami, Kapo03 -> Kapo013, Django -> Dj Sonicko
    [['YagamiDGT','Yagami'],['Kapo03','Kapo013'],['Django','Dj Sonicko']].forEach(([a,b])=>replaceIdDeep(state.seasons, a, b));
    state.company.dbv=9; }
  if(state.company && (state.company.dbv||0)<10){   // Layo se llama Layto
    state.freestylers.forEach(f=>{ if(!f.custom && f.name==='Layo') f.name='Layto'; });
    state.company.dbv=10; }
  if(state.company && (state.company.dbv||0)<11){   // Vokbulario es peruano
    state.freestylers.forEach(f=>{ if(!f.custom && f.name==='Vokbulario') f.country='Perú'; });
    state.company.dbv=11; }
  if(state.company && (state.company.dbv||0)<12){   // Kevin Mil Problemas es argentino (compite como español, como Pirry)
    state.freestylers.forEach(f=>{ if(!f.custom && f.name==='Kevin Mil Problemas') f.country='Argentina'; });
    state.company.dbv=12; }
  if(state.company && state.company.mode!=='sandbox' && state.company.infinite){   // Empresario y Pandemia ya no tienen modo infinito: queda el Sandbox desbloqueado
    unlockSandbox(); state.company.infinite=false; state.company.sbxWon=true; if(state.company.tut) state.company.tut.inf=true; }
  const s=cur(); const ref=new Set();
  if(s){ Object.values(s.leagues||{}).forEach(L=>L.competitors.forEach(id=>ref.add(id)));
    if(rbOn(s)){ s.rb.events.forEach(e=>e.participants.forEach(id=>ref.add(id))); (s.rb.inter.qualifiers||[]).forEach(id=>ref.add(id)); (s.rb.interPodium||[]).forEach(id=>ref.add(id)); } }
  state.freestylers=state.freestylers.filter(f=>!f.plaza || ref.has(f.id));
  state.freestylers.forEach(f=>{ if(!f.photo && presetPhoto(f.name)) f.photo=presetPhoto(f.name); if(f.hype==null) f.hype=randHype(f.fama); if(!STYLES[f.style]) f.style=defaultStyle(f.name); const fx=COUNTRY_FIX[f.name]; if(fx && (f.country==='México'||f.country==='Caribe')) f.country=fx; });
  const have=new Set([...state.freestylers, ...(state.retirados||[])].filter(f=>!f.custom).map(f=>f.name.toLowerCase()));   // los creados por el usuario no tapan a un oficial nuevo con su nombre
  Object.entries(REAL_PRESET).forEach(([country,list])=> list.forEach(([name,nivel,fama])=>{
    if(!have.has(name.toLowerCase())) state.freestylers.push({id:uid('f'), name, country, nivel, fama, hype:randHype(fama), legend:PRESET_LEGENDS.includes(name), style:defaultStyle(name)});
  }));
}
export function isPrimeDay(y,d){ const w=dayToDate(y,d).getUTCDay(); return w===5||w===6||w===0; }   // viernes, sábado o domingo
export const WEEKDAY_TICKET = 0.7;   // taquilla de lunes a jueves
/* ---- sedes ---- */
export function recentSedes(seasons, kind){
  return seasons.slice(-2).map(s=> kind==='rb' ? (rbOn(s) && s.rb.inter.sede) : (s.intlEnabled && s.intl && s.intl.sede)).filter(Boolean);
}
export function pickSede(excluded){
  const opts=SEDES.filter(x=>!excluded.includes(x));
  const tot=opts.reduce((a,x)=>a+(SEDE_W[x]||1),0); let r=Math.random()*tot;
  for(const x of opts){ r-=(SEDE_W[x]||1); if(r<=0) return x; }
  return opts[0];
}
export function fmsSedeBlocked(){ const s=cur(); const i=state.seasons.indexOf(s); return recentSedes(state.seasons.slice(0,i),'fms'); }
export function setIntlSede(c){
  const s=cur(); if(s.phase!=='pre') return;
  if(fmsSedeBlocked().includes(c)){ pantalla.toast(`${c} fue sede hace menos de 3 temporadas.`); return; }
  s.intl.sede=c; pantalla.render();
}
/* ---- calendario Red Bull ---- */
export function rbGenerateSchedule(s, prevSeasons){
  const diy=daysInYear(s.year);
  const taken=new Set(seasonEvents(s).map(e=>e.day));
  const order=shuffle(RB_ALL.filter(x=>!(x.key===RB_PLZ.key && state.company && state.company.mode==='pandemia')).map(x=>x.key));   // en pandemia no hay Torneo de Plazas
  const start=25, end=300, step=(end-start)/(order.length-1);
  const events=order.map((k,i)=>{
    let d=Math.round(start+i*step+rnd(-6,6)); while(taken.has(d) || !isPrimeDay(s.year,d)) d++; taken.add(d);
    return {key:k, day:d, participants:[], seeds:[], bracket:null, champion:null, runnerUp:null, third:null, fourth:null, played:false};
  });
  let id=diy-rint(14,28); while(taken.has(id) || !isPrimeDay(s.year,id)) id--;
  s.rb={ events, drawn:false, interPodium:[],
    inter:{day:id, voteDay:id-7, sede:pickSede(recentSedes(prevSeasons,'rb')), voted:false, candidates:[], userVotes:[], votedIn:[],
           qualifiers:[], reasons:{}, bracket:null, champion:null, runnerUp:null, third:null, fourth:null, played:false} };
}
export function rbEventsList(s){
  if(!rbOn(s)) return [];
  return [...s.rb.events.map(e=>({day:e.day, key:e.key})), {day:s.rb.inter.day, key:RB_INT.key}].sort((a,b)=>a.day-b.day);
}
export function rbByDay(s){ const m={}; rbEventsList(s).forEach(e=>m[e.day]=e); return m; }
export function rbEvent(s,k){ return k===RB_INT.key ? s.rb.inter : s.rb.events.find(e=>e.key===k); }
/* ---- sorteo de participantes ---- */
export function probPick(sorted, n){
  if(sorted.length<=n) return sorted.map(f=>f.id);
  const chosen=[]; const taken=new Set(); let guard=0;
  while(chosen.length<n && guard++<50){
    for(const f of sorted){ if(chosen.length>=n) break; if(taken.has(f.id)) continue; if(Math.random()<(isTeamRQ(f.id)?RQ_RB_P:RB_PARTICIPATION)){ chosen.push(f.id); taken.add(f.id); } }
  }
  return chosen;
}
export function rbPrevSeason(s){ const i=state.seasons.indexOf(s); return i>0 ? state.seasons[i-1] : null; }
export function rbFirstPodium(){
  const ids=RB_FIRST_PODIUM.map(n=>state.freestylers.find(f=>f.name.toLowerCase()===n.toLowerCase())).filter(Boolean).map(f=>f.id);
  state.freestylers.slice().sort((a,b)=>b.fama-a.fama).forEach(f=>{ if(ids.length<3 && !ids.includes(f.id)) ids.push(f.id); });
  return ids;
}
export function rbDraw(s){
  if(!rbOn(s) || s.rb.drawn) return;
  const prev=rbPrevSeason(s); const prevRB=rbOn(prev) ? prev.rb : null;
  s.rb.interPodium = (prevRB && prevRB.inter.played) ? [prevRB.inter.champion, prevRB.inter.runnerUp, prevRB.inter.third].filter(id=>id&&activo(id)) : rbFirstPodium();
  const isJal=id=>(fby(id)||{}).name==='Jaloner';
  s.rb.interPodium=s.rb.interPodium.filter(id=>!isJal(id));
  const used=new Set(s.rb.interPodium);
  const prevPodium0=k=>{ const e=prevRB && prevRB.events.find(x=>x.key===k); return e&&e.played ? [e.champion,e.runnerUp,e.third] : []; };
  // algunos no quieren ir a Red Bull esta temporada (salvo que ya estén clasificados por podio; Jaloner nunca va)
  { const seeded=new Set([...s.rb.interPodium, ...RB_ALL.flatMap(d=>prevPodium0(d.key))]);
    state.freestylers.forEach(f=>{ if(!fsFlag(f,'rb')){ used.add(f.id); return; } const p=RB_DECLINE[f.name]; if(!p) return; if(f.name!=='Jaloner' && seeded.has(f.id)) return; if(Math.random()<p) used.add(f.id); }); }
  const prevPodium=k=>{ const e=prevRB && prevRB.events.find(x=>x.key===k); return e&&e.played ? [e.champion,e.runnerUp,e.third] : []; };
  // EEUU y Centroamérica comparten cantera: un mismo freestyler puede ir a una u otra, nunca a las dos
  const shared=['rb_usa','rb_cen'];
  // los uruguayos van a la Sudamérica y, si sobran, también pueden ir a la Centroamérica (nunca a EEUU)
  const elig=(def,f)=> (fHome(f)==='Uruguay' && def.key==='rb_cen') ? true : shared.includes(def.key) ? (fHome(f)!=='Uruguay' && shared.some(k=>rbdef(k).countries.includes(fHome(f)))) : def.countries.includes(fHome(f));
  // primero los podios de todas las nacionales
  const seedsBy={};
  RB_NATS.forEach(def=>{ const sd=prevPodium(def.key).filter(id=>id && activo(id) && !used.has(id) && elig(def,fby(id))); sd.forEach(id=>used.add(id)); seedsBy[def.key]=sd; });
  // Torneo de Plazas (se sortea antes que las nacionales): un competidor por país, sin estrellas (como mucho 2 de +83 de fama).
  // El podio anterior entra directo y no cuenta para la regla de un país por edición.
  { const pev=rbEvent(s,RB_PLZ.key); if(pev){
    const seeds=prevPodium(RB_PLZ.key).filter(id=>id && activo(id) && !used.has(id)); seeds.forEach(id=>used.add(id));
    const byCountry={}; state.freestylers.filter(f=>!used.has(f.id)).forEach(f=>{ (byCountry[f.country]=byCountry[f.country]||[]).push(f); });
    const need=16-seeds.length; const countries=shuffle(Object.keys(byCountry)); let starsLeft=Math.floor(Math.random()*3); const picked=[];
    for(const c of countries){ if(picked.length>=need) break;
      const list=byCountry[c].slice().sort((a,b)=>quality(b)-quality(a));
      const low=list.filter(f=>f.fama<=83), high=list.filter(f=>f.fama>83);
      let f=null;
      if(high.length && starsLeft>0 && Math.random()<0.35){ f=high[Math.floor(Math.random()*high.length)]; starsLeft--; }
      else if(low.length){ const top=low.slice(0, Math.max(3, Math.ceil(low.length*0.5))); f=top[Math.floor(Math.random()*top.length)]; }
      if(f){ picked.push(f.id); used.add(f.id); } }
    // si no hay países suficientes, se completa (sin estrellas) repitiendo país lo mínimo posible
    if(picked.length<need){ const extra=state.freestylers.filter(f=>!used.has(f.id) && f.fama<=83).sort((a,b)=>quality(b)-quality(a));
      const cnt={}; picked.forEach(id=>{ const c=fby(id).country; cnt[c]=(cnt[c]||0)+1; });
      extra.sort((a,b)=>(cnt[a.country]||0)-(cnt[b.country]||0)); for(const f of extra){ if(picked.length>=need) break; picked.push(f.id); used.add(f.id); cnt[f.country]=(cnt[f.country]||0)+1; } }
    pev.seeds=seeds; pev.participants=[...seeds, ...picked]; } }
  const order=RB_NATS.filter(d=>!shared.includes(d.key));
  const sh=shuffle(RB_NATS.filter(d=>shared.includes(d.key)));
  // las dos compartidas eligen alternándose, para que ninguna se quede con todos los buenos
  order.forEach(def=>{
    const ev=rbEvent(s,def.key); const seeds=seedsBy[def.key];
    const pool=state.freestylers.filter(f=>elig(def,f) && !used.has(f.id)).sort((a,b)=>quality(b)-quality(a));
    // Red Bull Sudamérica: primero los uruguayos (con su % de participación), luego la selección normal
    const pre = def.key==='rb_sud' ? pool.filter(f=>fHome(f)==='Uruguay' && Math.random()<RB_PARTICIPATION).slice(0,16-seeds.length).map(f=>f.id) : [];
    const picked=[...pre, ...probPick(pool.filter(f=>!pre.includes(f.id)), 16-seeds.length-pre.length)]; picked.forEach(id=>used.add(id));
    ev.seeds=seeds; ev.participants=[...seeds, ...picked];
  });
  sh.forEach(def=>{ const ev=rbEvent(s,def.key); ev.seeds=seedsBy[def.key]; ev.participants=[...ev.seeds]; });
  // Centroamérica: primero los uruguayos que no han entrado en la Sudamérica (con su % de participación)
  { const ev=rbEvent(s,'rb_cen'); if(ev){ state.freestylers.filter(f=>fHome(f)==='Uruguay' && !used.has(f.id)).sort((a,b)=>quality(b)-quality(a)).forEach(f=>{ if(ev.participants.length<16 && Math.random()<RB_PARTICIPATION){ ev.participants.push(f.id); used.add(f.id); } }); } }
  let guard=0;
  while(sh.some(def=>rbEvent(s,def.key).participants.length<16) && guard++<400){
    let progress=false;
    for(const def of sh){
      const ev=rbEvent(s,def.key); if(ev.participants.length>=16) continue;
      const pool=state.freestylers.filter(f=>elig(def,f) && !used.has(f.id)).sort((a,b)=>quality(b)-quality(a));
      const pk=probPick(pool,1); if(pk.length){ ev.participants.push(pk[0]); used.add(pk[0]); progress=true; }
    }
    if(!progress) break;
  }
  // si algún torneo no llega a 16 (cantera muy corta), se completa con libres
  [...s.rb.events].forEach(ev=>{
    if(ev.participants.length>=16) return;
    const near=['México','Venezuela','Colombia','Cuba','Puerto Rico','República Dominicana','Panamá','Costa Rica'];
    const reg=['rb_usa','rb_cen','rb_sud'].includes(ev.key);
    const pref=f=> ((ev.key==='rb_usa'||ev.key==='rb_cen') && near.includes(f.country)) || (ev.key==='rb_sud' && (f.country==='Colombia'||f.country==='México')) ? 1 : 0;
    // en las regionales el relleno va de menos a más nivel: los buenos de México y Colombia se quedan para su nacional
    const extra=state.freestylers.filter(f=>!used.has(f.id)).sort((a,b)=>pref(b)-pref(a) || (reg ? quality(a)-quality(b) : quality(b)-quality(a)));
    while(ev.participants.length<16 && extra.length){ const f=extra.shift(); ev.participants.push(f.id); used.add(f.id); }
  });
  s.rb.drawn=true; rbSanitize(s);
  addLog(s, 0, `Red Bull anuncia sus ${s.rb.events.length} torneos clasificatorios. Internacional en <b>${s.rb.inter.sede}</b> (${fmtDay(s.year,s.rb.inter.day)}).`, 'rb');
}
// candado: nadie puede estar en dos clasificatorias Red Bull de la misma temporada (ni repetido en una).
// Se revisa al sortear, antes de jugar cada torneo y al cargar partida; si hay un repetido se cambia por un libre apto.
export function rbEligTop(def,f){ const h=fHome(f); if(def.key===RB_PLZ.key) return f.fama<=83;
  if(h==='Uruguay' && def.key==='rb_cen') return true;
  if(def.key==='rb_usa'||def.key==='rb_cen') return h!=='Uruguay' && ['rb_usa','rb_cen'].some(k=>rbdef(k).countries.includes(h));
  return def.countries.includes(h); }
export function rbSanitize(s){
  if(!rbOn(s) || !s.rb.drawn) return 0;
  const evs=s.rb.events.slice().sort((a,b)=>(b.played?1:0)-(a.played?1:0) || a.day-b.day);
  const seen=new Set(s.rb.interPodium||[]); let fixed=0;
  evs.forEach(ev=>{ if(ev.played){ (ev.participants||[]).forEach(id=>seen.add(id)); return; }
    const keep=[]; (ev.participants||[]).forEach(id=>{ if(fby(id) && !seen.has(id)){ keep.push(id); seen.add(id); } else fixed++; });
    if(keep.length!==(ev.participants||[]).length){
      const def=rbdef(ev.key); const free=state.freestylers.filter(f=>!seen.has(f.id));
      const pool=[...free.filter(f=>rbEligTop(def,f)).sort((a,b)=>quality(b)-quality(a)), ...free.filter(f=>!rbEligTop(def,f) && f.fama<=83).sort((a,b)=>quality(a)-quality(b))];
      while(keep.length<16 && pool.length){ const f=pool.shift(); keep.push(f.id); seen.add(f.id); }
      ev.participants=keep; ev.seeds=(ev.seeds||[]).filter(id=>keep.includes(id)); ev.order=null; }
    if(ev.order && (ev.order.length!==ev.participants.length || ev.order.some(id=>!ev.participants.includes(id)))) ev.order=null; });
  return fixed; }
// cuadro de las internacionales: se intenta que en la primera ronda no se crucen dos del mismo país (si no hay forma, se deja)
export function koSpread(ids){ const o=shuffle(ids); const c=i=>(fby(o[i])||{}).country||''; const bad=i=>c(i)&&c(i)===c(i^1);
  for(let g=0; g<200; g++){ const i=[...Array(o.length).keys()].find(x=>x%2===0 && bad(x)); if(i==null) break;
    const opts=shuffle([...Array(o.length).keys()].filter(j=>(j>>1)!==(i>>1)));
    const j=opts.find(j=>{ const a=o[i+1], b=o[j]; o[i+1]=b; o[j]=a; const ok=!bad(i) && !bad(j); o[i+1]=a; o[j]=b; return ok; });
    if(j==null) break; const t=o[i+1]; o[i+1]=o[j]; o[j]=t; }
  return o; }
/* ---- eliminatorias ---- */
export function runKnockout(ids, bonus, vmult){
  const rounds=[]; const r0=[];
  for(let i=0;i<ids.length;i+=2) r0.push({a:ids[i], b:ids[i+1], result:null});
  rounds.push(r0);
  let semis=[];
  while(true){
    const r=rounds[rounds.length-1];
    r.forEach(m=> simulateBattle(m, bonus));
    if(r.length===2) semis=r.map(m=>m.result.loser);
    if(r.length===1) break;
    const nx=[]; for(let i=0;i<r.length;i+=2) nx.push({a:r[i].result.winner, b:r[i+1].result.winner, result:null});
    rounds.push(nx);
  }
  const third={a:semis[0], b:semis[1], result:null}; simulateBattle(third, bonus);
  const fin=rounds[rounds.length-1][0];
  rounds.flat().concat([third]).forEach(m=>{ m.views=battleViews(m, vmult||1); });
  return {bracket:{rounds, third}, champion:fin.result.winner, runnerUp:fin.result.loser, third:third.result.winner, fourth:third.result.loser};
}
export const RB_DECLINE={'Jaloner':1, 'Walls':0.9, 'Piezas':0.9, 'Wos':0.8, 'Trueno':0.8, 'Duki':0.8, 'Lit Killah':0.8, 'ChysteMC':0.8, 'Dani Ribba':0.8, 'Khan':0.8, 'Papo':0.7, 'Bnet':0.7, 'Acru':0.7, 'TiagoPZK':0.7};
export function sedeBonus(sede){ return sede ? (id=> { const f=fby(id); if(!f) return 0; return (f.country===sede ? LOCAL_BONUS : 0) + (sede==='México' && f.name==='Aczino' ? 10 : 0); }) : null; }
export function uqLocalismo(s, ids, sede, comp, d, champ){ const ac=state.freestylers.find(f=>f.name==='Aczino'); if(sede!=='México' || !ac || champ!==ac.id) return;
  uqPush(s, {day:d+1, type:'local', comp, fid:ac.id, ids:ids.slice()}); }
export function addFama(id, d){ const f=fby(id); if(f) f.fama=Math.round(clamp(f.fama+d,5,99)); }
export function runRBEvent(s, ev, d){
  if(!s.rb.drawn) rbDraw(s); rbSanitize(s);
  const r=runKnockout(ev.order||shuffle(ev.participants), null, 0.8*0.8*(ev.key===RB_PLZ.key?1:1.1));
  Object.assign(ev, r, {played:true}); ascAwardRB(s, ev.participants, r.bracket, ['rb_sud','rb_cen',RB_PLZ.key].includes(ev.key) ? 0.5 : 1, ev);
  addFama(r.champion,5); addFama(r.runnerUp,2); addFama(r.third,1);
  const hn=finalHype(r.champion, r.runnerUp, false);
  addLog(s, d, `🔴 <b>${fname(r.champion)}</b> gana la ${rbdef(ev.key).name} ante ${fname(r.runnerUp)} y va al Internacional.${hn}`, 'rb');
}
/* ---- votación de comodines ---- */
export function rbCandidates(s){ return RB_NATS.map(n=>rbEvent(s,n.key)).filter(e=>e.played).map(e=>e.runnerUp); }
export function rbNeedsVote(s, d){ return rbOn(s) && !s.rb.inter.voted && d>=s.rb.inter.voteDay; }
export const RB_COMODINES = 3;
// pone o quita un voto
export function votarComodin(id){
  const v=state.ui.rbVotes||[];
  if(!v.includes(id) && v.length>=RB_COMODINES){ pantalla.toast(`Ya tienes ${RB_COMODINES} votos. Quita uno para cambiarlo.`); return; }
  state.ui.rbVotes=v.includes(id) ? v.filter(x=>x!==id) : [...v, id]; pantalla.render();
}
// cuenta los votos; false si todavía faltan
export function confirmarComodines(){
  const v=state.ui.rbVotes||[]; if(v.length!==RB_COMODINES) return false;
  rbResolveVote(cur(), v); state.ui.rbVotes=[]; return true;
}
export function rbResolveVote(s, userVotes){
  const I=s.rb.inter; const cands=rbCandidates(s);
  // siempre pasan los 3 con más fama, se vote lo que se vote
  const chosen=shuffle(cands.slice()).sort((a,b)=>fby(b).fama-fby(a).fama).slice(0,3);
  I.candidates=cands; I.userVotes=userVotes.slice(); I.votedIn=chosen; I.voted=true;
  // clasificados: 10 campeones + podio anterior + 3 votados
  const reasons={};
  s.rb.events.forEach(e=>{ if(e.played) reasons[e.champion]=`Campeón ${rbdef(e.key).name}`; });
  s.rb.interPodium.forEach((id,i)=>{ if(!reasons[id]) reasons[id]=`Podio del Internacional anterior (${i+1}º)`; });
  chosen.forEach(id=>{ if(!reasons[id]) reasons[id]='Votación (comodín)'; });
  const rest=cands.filter(id=>!reasons[id]).sort((a,b)=>fby(b).fama-fby(a).fama);
  while(Object.keys(reasons).length<16 && rest.length){ reasons[rest.shift()]='Plaza vacante (fama)'; }
  I.reasons=reasons; I.qualifiers=Object.keys(reasons).slice(0,16);
  addLog(s, s.day, `🗳️ Votación Red Bull: ${chosen.map(id=>'<b>'+fname(id)+'</b>').join(', ')} completan los 16 del Internacional.`, 'rb');
}
export function runRBInter(s, d){
  const I=s.rb.inter;
  if(!I.voted) rbResolveVote(s, []);
  const r=runKnockout(I.order||koSpread(I.qualifiers), sedeBonus(I.sede), 2.2*0.4); { const fin=r.bracket.rounds[r.bracket.rounds.length-1][0]; fin.views=Math.round(fin.views*1.15); }
  Object.assign(I, r, {played:true}); ascAwardRB(s, I.qualifiers, r.bracket, 2, I); uqViral(s, r.bracket, 'rb', d); uqLocalismo(s, I.qualifiers, I.sede, 'rb', d, r.champion);
  addFama(r.champion,10); addFama(r.runnerUp,4); addFama(r.third,2);
  const hn=finalHype(r.champion, r.runnerUp, true);
  const loc=fby(r.champion).country===I.sede ? ' ¡Gana el local!' : '';
  addLog(s, d, `🏆 <b>${fname(r.champion)}</b> campeón de la ${RB_INT.name} en ${I.sede} ante ${fname(r.runnerUp)}.${loc}${hn}`, 'rb');
}
