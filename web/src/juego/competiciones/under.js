import { ascAwardUnder, ascOf, ascRanking } from './ascenso.js'
import { quality, rbEventsList, rbOn, runKnockout } from './red-bull.js'
import { LEAGUES, natKeys } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { pick, rint } from '../datos/generador-freestylers.js'
import { UQ_REFUSE } from '../eventos/unicos.js'
import { isTeamRQ, rqUnderInject } from '../eventos/whatsapp.js'
import { fsFlag } from '../nucleo/base-de-datos.js'
import { activo, cur, fby, fname, state } from '../nucleo/estado.js'
import { mundo } from '../nucleo/ganchos.js'
import { dayToDate, daysInYear, monthOf } from '../nucleo/fechas.js'
import { isRival } from '../simulacion/batallas-fms.js'
import { seasonEvents } from '../simulacion/calendario.js'
import { shuffle } from '../simulacion/ligas.js'
import { addHype, addLog, simulateBattle } from '../simulacion/simulacion.js'

/* =========================================================================
   COMPETICIONES UNDER (externas, entre semana, pocas visitas)
========================================================================= */
export const UNDER_DEFS = [
  {key:'u_cuna',  name:'Cuna de Oro',       short:'CDO', countries:['Argentina'], famaMax:85, color:'#C9A227'},
  {key:'u_gr',    name:'General Rap',       short:'GR',  countries:['España'],    famaMax:83, color:'#2E86DE'},
  {key:'u_bdm',   name:'BDM Internacional', short:'BDM', countries:null,          famaMax:83, perCountry:true, color:'#B03A2E'},
  {key:'u_chess', name:'Chess Battle',      short:'CHS', countries:['México'],    famaMax:85, exc:['Rapder'], color:'#16A085'},
  {key:'u_dem',   name:'DEM Battles',       short:'DEM', countries:['Chile'],     famaMax:85, color:'#7D3C98'},
];
export const MFU = {key:'u_mfu', name:'Monster Fu', short:'MFU', color:'#6AB04C'};
export const MFU_ES=['Zasko','Sweet Pain','Arkano','Davisito','Sara Socas','Navas','Mr. Ego','Tirpa','Compare Flow','Swit Eme','Kmbra','Khan','Alek','Krisan','Nacho SRK','Mike Shinobi','NQP','Segrelles','Kevin Mil Problemas','Fabiuki','NG','Bélico','CDFlex','Klenchos','Luisaker','Isma72','Dr. Filtros','Triple R','Ortega','Ibán','Viti','Niki DMT','Tanquecrack','Kavron','Bohemia','Arcoiris','Sozat','Le33','BTP','Akar','Argente','Kusho','Ortiz'];
export const MFU_INT=['Teorema','Ricto','Bigtamina','Anubis','Scub','Replik','Klan','Lit Killah','Acru','Abel','Kodigo','MP','CTZ','Issy','Sophia','KG','Skill','Necia','Rasta'];
export const UNDER_EXC = ['Teorema','El Menor','Acru','Dyse','Alek','Segrelles','Dalia','Mr. Ego','Kodigo','HDR','Abel','Mecha','Naista','MP','Stick','Replik','NQP','Fat N','Dani VK','Tirpa','Anubis','Bélico','Jesse Pungaz','Exe','Sophia','Kmbra','Nez','Rodamiento','Joqerr','Fabiuki','CTZ','Tata','Fat Tony','Potencia'];
export const UNDER_RARE = ['El Menor','Acru'];
export function udef(key){ return key===MFU.key ? MFU : (UNDER_DEFS.find(d=>d.key===key) || UNDER2_DEFS.find(d=>d.key===key)); }
/* ---- competiciones under nuevas: cualquier día de la semana, menos hype y menos puntos de ascenso; solo si su FMS está activa ---- */
export const ASC_UNDER2=[250,500,150,100];   // final, semis, cuartos, octavos
export const U2=(key,name,short,countries,color,o)=>Object.assign({key, name, short, countries, color, u2:true, hype:2, pts:ASC_UNDER2, logo:key, lg:(LEAGUES.find(l=>l.countries.includes(countries[0]))||{}).key}, o||{});
export const UNDER2_DEFS=[
  U2('u_bdm_es','BDM España','BDM',['España'],'#B03A2E',{bdm:true, logo:'u_bdm'}), U2('u_bdm_ar','BDM Argentina','BDM',['Argentina'],'#B03A2E',{bdm:true, logo:'u_bdm'}),
  U2('u_bdm_mx','BDM México','BDM',['México'],'#B03A2E',{bdm:true, logo:'u_bdm'}), U2('u_bdm_cl','BDM Chile','BDM',['Chile'],'#B03A2E',{bdm:true, logo:'u_bdm'}),
  U2('u_bdm_pe','BDM Perú','BDM',['Perú'],'#B03A2E',{bdm:true, logo:'u_bdm'}), U2('u_bdm_co','BDM Colombia','BDM',['Colombia'],'#B03A2E',{bdm:true, logo:'u_bdm'}),
  U2('u_cf_es','Copa Federación España','CF',['España'],'#B8860B',{logo:'u_cf'}), U2('u_cf_ar','Copa Federación Argentina','CF',['Argentina','Uruguay'],'#B8860B',{logo:'u_cf'}),
  U2('u_cf_mx','Copa Federación México','CF',['México'],'#B8860B',{logo:'u_cf'}), U2('u_cf_cl','Copa Federación Chile','CF',['Chile'],'#B8860B',{logo:'u_cf'}),
  U2('u_cf_pe','Copa Federación Perú','CF',['Perú'],'#B8860B',{logo:'u_cf'}), U2('u_cf_co','Copa Federación Colombia','CF',['Colombia','Venezuela','Ecuador'],'#B8860B',{logo:'u_cf'}),
  U2('u_trb','TodoRap Benidorm','TRB',['España'],'#C0392B'), U2('u_gold','Gold Battle','GB',['España'],'#2C2C2C'), U2('u_mbr','Mira El Buen Rap','MBR',['España'],'#8E44AD'),
  U2('u_fon','Fontana','FON',['Argentina'],'#1F3A93'), U2('u_rdb','Raperos de Barrio','RDB',['Argentina'],'#E67E22'), U2('u_hdc','Habitación del Cypher','HDC',['Argentina'],'#A0522D'), U2('u_tdf','Templo del Freestyle','TDF',['Argentina'],'#F39C12'),
  U2('u_cdp','El Club de la Pelea','CDP',['México'],'#3A3A3A'), U2('u_gdl','Ghetto Dreams League','GDL',['México'],'#555555'),
  U2('u_cdb','Código de Barras','CDB',['Colombia'],'#111111'), U2('u_ddf','Dragones del Freestyle','DDF',['Perú'],'#8B0000'),
  U2('u_li','Liga Inmortal','LI',['Chile'],'#E91E63'), U2('u_esu','Esurbano','ESU',['Chile'],'#2E86DE'),
  U2('u_9na','9na Avenida','9NA',['Uruguay'],'#0E3B2E',{size:8, anyFama:true}),
];
export const U2_FAMA=79;
// bajan a estas under aunque se pasen de fama (aparte de los de las under de siempre): 0.35 normal · 0.08 rarísimo · 0.02 extremadamente raro
export const U2_DOWN={'Mnak':0.08,'Alek':0.35,'Segrelles':0.35,'Navas':0.35,'Abel':0.35,'HDR':0.35,'Mecha':0.08,'Teorema':0.08,'El Menor':0.02,'Necia':0.35,'Sumeria':0.35,'Sweet Pain':0.02,'Acru':0.02,'Skiper':0.08,'Dani VK':0.35,'Yun':0.35,'Dam':0.35,'Exe':0.35,'MP':0.35,'Stick':0.35,'Replik':0.08,'Mr. Ego':0.35};
export function under2Generate(s, from){ if(!s || s.under2) return; s.under2=true; if(!s.under) s.under=[];
  const y=s.year, diy=daysInYear(y); from=Math.max(from||0, 1);
  const busy=new Set([...seasonEvents(s).map(e=>e.day), ...rbEventsList(s).map(e=>e.day), ...s.under.map(e=>e.day)]); if(rbOn(s)) busy.add(s.rb.inter.voteDay);
  natKeys(s).forEach(k=>{ const L=s.leagues[k]; if(L && L.fuDate!=null) busy.add(L.fuDate); });
  const pickIn=(a,b)=>{ const days=[]; for(let d=Math.max(a,from); d<=Math.min(b,diy-2); d++) if(!busy.has(d)) days.push(d); if(!days.length) return null; const d=pick(days); busy.add(d); return d; };
  const act=new Set(natKeys(s));
  UNDER2_DEFS.forEach(def=>{ if(!act.has(def.lg) || s.under.some(e=>e.key===def.key)) return; const d=pickIn(20, diy-60); if(d!=null) s.under.push({key:def.key, day:d, played:false}); });
  // la BDM Internacional va a final de temporada (después de las BDM nacionales)
  const bdm=s.under.find(e=>e.key==='u_bdm'); if(!bdm || !bdm.played){ let d=pickIn(diy-45, diy-4); if(d==null) d=pickIn(from, diy-2);
    if(d!=null){ if(bdm) bdm.day=d; else s.under.push({key:'u_bdm', day:d, played:false}); } }
  s.under.sort((a,b)=>a.day-b.day); let k=0; s.under.forEach(e=>{ if(e.key===MFU.key) e.n=++k; }); }
// tu gente no va a competiciones de otros sin tu permiso
const libres=()=>{ const puede=mundo.permiso(); return state.freestylers.filter(f=>puede(f.id)); };
export function under2Draw(ev, def){ const s=cur(); const size=def.size||16; let ids;
  if(def.bdm) ids=underPick(libres().filter(f=>def.countries.includes(fHome(f)) && underEligible(f,{famaMax:83})), size);
  else { const top=new Set(); if(ascOf(s).mode==='rank') natKeys(s).forEach(k=>ascRanking(s,k).slice(0,5).forEach(r=>top.add(r.id)));
    const ok=f=>{ if(!def.countries.includes(fHome(f))) return false; if(def.anyFama) return !UQ_REFUSE[f.name]; if(isTeamRQ(f.id)) return true;
      const dn=U2_DOWN[f.name]; if(dn!=null) return Math.random()<dn; if(UQ_REFUSE[f.name]) return false; if(f.fama<U2_FAMA) return true; return top.has(f.id) && Math.random()<0.05; };
    ids=underPick(libres().filter(ok), size); }
  if(ids.length<size){ const rest=libres().filter(f=>!ids.includes(f.id) && def.countries.includes(fHome(f)) && !UQ_REFUSE[f.name]).sort((a,b)=>a.fama-b.fama); ids.push(...rest.slice(0,size-ids.length).map(f=>f.id)); }
  if(ids.length<size){ ids.push(...underPick(libres().filter(f=>!ids.includes(f.id) && f.fama<U2_FAMA && !UQ_REFUSE[f.name]), size-ids.length)); }
  rqUnderInject(ev, def, ids); ev.participants=ids.slice(0,size); return ev.participants; }
export function isWeekday(y,d){ const w=dayToDate(y,d).getUTCDay(); return w>=1 && w<=5; }
export function underGenerate(s, from){
  const y=s.year, diy=daysInYear(y); from=from||0;
  const busy=new Set([...rbEventsList(s).map(e=>e.day), ...seasonEvents(s).map(e=>e.day)]); if(rbOn(s)) busy.add(s.rb.inter.voteDay);
  const pickDay=m=>{ const days=[]; for(let d=Math.max(from,0); d<diy; d++){ if(monthOf(y,d)===m && isWeekday(y,d) && !busy.has(d) && !busy.has(d-1) && !busy.has(d+1)) days.push(d); } if(!days.length) return null; const d=days[Math.floor(Math.random()*days.length)]; busy.add(d); return d; };
  const months=shuffle([...Array(11).keys()].map(x=>x+1)).filter(m=>monthOf(y,Math.max(from,0))<=m);
  const ev=[]; let mi=0;
  UNDER_DEFS.filter(d=>d.key!=='u_bdm').forEach(def=>{ while(mi<months.length){   // la BDM Internacional se pone a final de temporada (under2Generate)
   const d=pickDay(months[mi++]); if(d!=null){ ev.push({key:def.key, day:d, played:false}); break; } } });
  const mm=shuffle([...Array(12).keys()].filter(m=>monthOf(y,Math.max(from,0))<=m)); let n=0;
  for(const m of mm){ if(n>=3) break; const d=pickDay(m); if(d!=null){ ev.push({key:MFU.key, day:d, played:false, n:++n}); } }
  s.under=ev.sort((a,b)=>a.day-b.day); let k=0; s.under.forEach(e=>{ if(e.key===MFU.key) e.n=++k; });
}
export function underByDay(s){ const m={}; (s.under||[]).forEach(e=>m[e.day]=e); return m; }
export function underEligible(f, def){
  if(isTeamRQ(f.id)) return true;   // Team RQ: compiten en las under aunque se pasen de fama
  if(UNDER_EXC.includes(f.name) || (def.exc && def.exc.includes(f.name))){ return UNDER_RARE.includes(f.name) ? Math.random()<0.1 : true; }
  return f.fama<=def.famaMax;
}
export function underPick(list, n){ const sorted=list.slice().sort((a,b)=>quality(b)-quality(a)); const out=[]; const pool=sorted.slice();
  while(out.length<n && pool.length){ const i=Math.min(pool.length-1, Math.floor(Math.pow(Math.random(),1.6)*pool.length)); out.push(pool.splice(i,1)[0].id); } return out; }
export function runUnder(s, ev, d){
  const def=udef(ev.key);
  if(ev.key===MFU.key){
    const byN=l=>l.map(n=>libres().find(f=>!f.custom && f.name===n)).filter(Boolean);
    const pool=libres().filter(f=>fsFlag(f,'mfu')); const es=pool.filter(f=>fHome(f)==='España'), intl=pool.filter(f=>fHome(f)!=='España');   // al azar entre los marcados como Monster
    const ni=rint(0,2); const ids=[...shuffle(es).slice(0,10-ni).map(f=>f.id), ...shuffle(intl).slice(0,ni).map(f=>f.id)];
    const must=['Zasko','Sweet Pain'].map(n=>libres().find(f=>f.name===n)).filter(f=>f && fsFlag(f,'mfu'));
    if(must.length && !must.some(f=>ids.includes(f.id))){ const pickM=shuffle(must); const want=Math.random()<0.4 ? pickM : [pickM[0]];
      want.forEach(f=>{ const i=ids.findIndex(id=>!must.some(x=>x.id===id) && fby(id).country==='España'); if(i>=0) ids[i]=f.id; else ids.push(f.id); }); }
    const ord=shuffle(ids); ev.battles=[];
    for(let i=0;i+1<ord.length && ev.battles.length<5;i+=2){ const m={a:ord[i], b:ord[i+1], result:null}; simulateBattle(m, null); m.views=Math.round(rint(100000,1000000)*(isRival(m.a,m.b)?1.15:1)); addHype(m.result.winner,3); ev.battles.push(m); }
    ev.played=true; ascAwardUnder(s, ev); underTutQueue(ev.key, ev.battles.map(m=>m.result.winner)); addLog(s, d, `🟢 ${def.name} #${ev.n}: ${ev.battles.map(m=>fname(m.result.winner)).join(', ')} ganan sus batallas.`, 'rb'); return;
  }
  const size=def.size||16; const ids=ev.order && ev.order.length===size ? ev.order.slice() : underDraw(ev);
  const r=runKnockout(ev.order && ev.order.length===size ? ev.order : shuffle(ids), null, 0.15);
  Object.assign(ev, r, {participants:ids, played:true}); ascAwardUnder(s, ev);
  const hy=def.hype||5; addHype(r.champion, hy); underTutQueue(ev.key, [r.champion]);
  addLog(s, d, `🟢 <b>${fname(r.champion)}</b> gana la ${def.name} ante ${fname(r.runnerUp)} (+${hy} de hype).`, 'rb');
}
export function underDraw(ev){ const def=udef(ev.key); let ids; if(def.u2) return under2Draw(ev, def);
  if(def.perCountry){ const s=cur(); const i=state.seasons.indexOf(s); const pv=i>0 ? state.seasons[i-1] : null;
    // BDM Internacional: el campeón vigente (la primera temporada, Anubis) + los campeones de las BDM nacionales + uno por país hasta 16
    const pe=pv && (pv.under||[]).find(e=>e.key==='u_bdm' && e.champion); const champ = pe && activo(pe.champion) && mundo.permiso()(pe.champion) ? pe.champion : (libres().find(f=>f.name==='Anubis')||{}).id;
    const nat=(s.under||[]).filter(e=>e.played && e.champion && (udef(e.key)||{}).bdm).map(e=>e.champion).filter(id=>fby(id) && mundo.permiso()(id));
    ids=[]; if(champ) ids.push(champ); nat.forEach(id=>{ if(!ids.includes(id)) ids.push(id); }); ev.qual={champ, nat:nat.slice()};
    const usedC=new Set(nat.map(id=>fby(id).country)); const by={}; libres().filter(f=>!ids.includes(f.id) && !usedC.has(f.country) && underEligible(f,def)).forEach(f=>{ (by[f.country]=by[f.country]||[]).push(f); });
    shuffle(Object.keys(by)).forEach(c=>{ if(ids.length<16) ids.push(underPick(by[c],1)[0]); });
    if(ids.length<16){ const rest=libres().filter(f=>f.fama<=def.famaMax && !ids.includes(f.id)); ids.push(...underPick(rest,16-ids.length)); } }
  else ids=underPick(libres().filter(f=>def.countries.includes(fHome(f)) && underEligible(f,def)), 16);
  if(ids.length<16){ ids.push(...underPick(libres().filter(f=>!ids.includes(f.id) && f.fama<=def.famaMax), 16-ids.length)); }
  if(def.key!=='u_bdm') rqUnderInject(ev, def, ids);   // en la BDM Internacional se respetan los clasificados
  ev.participants=ids; return ids;
}
/* ---- tutorial tras la primera competición Under ---- */
export function underTutQueue(key, winners){
  const c=state.company; if(!c) return; if(!c.tut) c.tut={}; if(c.tut.under) return;
  c.tut.under=true; state.ui.tutQ={t:'under', key, ids:winners.slice()};
}
