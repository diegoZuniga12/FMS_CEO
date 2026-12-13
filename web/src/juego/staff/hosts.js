import { INTL, LEAGUES, isWS, ldef, nrm, photoOf } from '../datos/constantes.js'
import { EXTRA_IMG } from '../datos/imagenes.js'
import { contractCost } from '../economia/contratos.js'
import { cur, fby, state } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { pantalla } from '../nucleo/puente.js'
import { djVal } from './djs.js'
import { jdVal } from './jurados.js'

/* =========================================================================
   SPEAKERS / HOSTS: uno por liga (obligatorio). Pasiva completa en su país, reducida fuera.
========================================================================= */
export var SPEAKERS=[
  {name:'Bekaesh',    cost:2500, country:'España',    fx:'stream', v:0.05, vf:0.025, txt:'Las jornadas son más amenas: {p} de probabilidad de que los streamers hablen bien de tu jornada'},
  {name:'Kenan',      cost:2000, country:'España',    fx:'ryker',  v:0.07, vf:0.04,  txt:'Aumenta el rendimiento de los competidores: {p} de probabilidad de Minutazos de Ryker'},
  {name:'Sarita',     cost:700,  country:'España',    fx:'exfee',  v:0.05, vf:0.025, txt:'Las exhibiciones cuestan un {m} menos'},
  {name:'Misionero',  cost:2500, country:'Argentina', fx:'views',  v:0.05, vf:0.025, txt:'{p} de visitas en las batallas'},
  {name:'Serko Fu',   cost:1500, country:'México',    fx:'salary', v:0.03, vf:0.01,  txt:'Reduce el salario de los competidores un {m}'},
  {name:'MKS',        cost:1500, fs:true,             fx:'refuse', v:0.05, vf:0.03,  txt:'Los competidores que rechazan la FMS tienen {p} de probabilidad de aceptar'},
  {name:'Dante',      cost:1500, fs:true,             fx:'bhype',  v:10,   vf:5,     txt:'+{n} puntos de hype en las batallas'},
  {name:'Victor Sur', cost:800,  country:'Argentina', fx:'spons',  v:0.05, vf:0.03,  txt:'{p} de ganancias de los patrocinadores'},
  {name:'Nazo',       cost:1500, country:'Colombia',  fx:'bhype',  v:10,   vf:5,     txt:'+{n} puntos de hype en las batallas'},
  {name:'Metz',       cost:2000, country:'Perú',      fx:'ptb',    v:0.04, vf:0.02,  txt:'Los competidores suben de nivel: {p} de PTB en las jornadas'},
  {name:'Cayu',       cost:1500, country:'Chile',     fx:'salary', v:0.03, vf:0.01,  txt:'Reduce el salario de los competidores un {m}'},
  {name:'Queen Mery', cost:2500, country:'España',    fx:'views',  v:0.05, vf:0.025, txt:'{p} de visitas en las batallas'},
  {name:'Shulio',     cost:700,  country:'Argentina', fx:'exfee',  v:0.05, vf:0.025, txt:'Las exhibiciones cuestan un {m} menos'},
  {name:'Clipper',    cost:700,  country:'Uruguay',   fx:'exfee',  v:0.05, vf:0.025, txt:'Las exhibiciones cuestan un {m} menos'},
  {name:'Marina',     cost:1000, country:'España',    fx:'gap',    v:10,   vf:5,     txt:'Las jornadas pueden estar {n} días más separadas sin perder hype'},
  {name:'Mbaka',      cost:2000, country:'España',    fx:'ptb',    v:0.04, vf:0.02,  txt:'Los competidores suben de nivel: {p} de PTB en las jornadas'},
];
export function spkBy(n){ return SPEAKERS.find(x=>x.name===n); }
export function spkFs(sp){ return sp.fs ? state.freestylers.find(f=>nrm(f.name)===nrm(sp.name)) : null; }
export function spkCountry(sp){ const f=spkFs(sp); return sp.country || (f?f.country:'—'); }
export function spkImg(sp){ const f=spkFs(sp); if(f) return photoOf(f); const k='spk_'+sp.name.toLowerCase().replace(/[^a-z]/g,''); return (typeof EXTRA_IMG!=='undefined' && EXTRA_IMG[k]) || null; }
export function spkLocal(sp, key){
  if(key===INTL.key || isWS(key)) return true;
  const def=ldef(key); const c=spkCountry(sp); if(!def || !def.countries) return true;
  if(def.countries.includes(c)) return true;
  if(key==='fms_caribe') return c==='México' || !LEAGUES.some(l=>l.countries.includes(c));
  return false;
}
export function spkAmt(sp, key){ return spkLocal(sp,key) ? sp.v : sp.vf; }
export function spkTxt(sp, key){ const a=spkAmt(sp,key); const pc=x=>(Math.round(x*1000)/10).toLocaleString('es-ES')+'%';
  return sp.txt.replace('{p}','+'+pc(a)).replace('{m}',pc(a)).replace('{n}',String(a)); }
export function spkVal(key, fx){
  const s=cur(); if(!s) return 0; let names=[];
  if(key===INTL.key) names=(s.intl && s.intl.speakers)||[]; else { const L=s.leagues && s.leagues[key]; if(L) names=spkList(L); }
  let v=0; names.forEach(n=>{ const sp=spkBy(n); if(sp && sp.fx===fx) v+=spkAmt(sp,key); });
  if(fx==='ryker' || fx==='refuse' || fx==='spons') v+=djVal(key,fx);
  if(fx==='stream' || fx==='views' || fx==='refuse') v+=jdVal(key,fx);
  return v;
}
export function spkLv(key){ return spkVal(key,'ptb')*75; }   // +4% de PTB ≈ +3 de nivel
export function spkList(L){ if(!L) return []; if(!L.speakers){ L.speakers = L.speaker ? [L.speaker] : []; L.spkCosts = L.speaker ? {[L.speaker]:L.spkCost||0} : {}; delete L.speaker; delete L.spkCost; } return L.speakers; }
export function spkSlots(key){ return isWS(key) ? 2 : ((state.company && state.company.stars>=3) ? 2 : 1); }
export function speakerKeyOf(s, name, onlyNat){ const n=nrm(name||''); return s.activeKeys.find(k=>(!onlyNat || !isWS(k)) && s.leagues[k] && spkList(s.leagues[k]).some(x=>nrm(x)===n)) || null; }
export function isSpeakerId(s, id){ const f=fby(id); return !!(f && SPEAKERS.some(sp=>sp.fs && nrm(sp.name)===nrm(f.name) && speakerKeyOf(s, sp.name))); }
export function competesAnywhere(s, id){ return s.activeKeys.some(k=>s.leagues[k] && s.leagues[k].competitors.includes(id)); }
export function spkRecontract(s, key){ const L=s.leagues[key];
  L.competitors.forEach(id=>{ const n=contractCost(fby(id),key), o=L.contracts[id]||0; if(n!==o){ state.company.money-=(n-o); s.fin.salaries+=(n-o); L.contracts[id]=n; } }); }
export function spkRefundAll(s, L){ spkList(L).forEach(n=>{ const c=(L.spkCosts||{})[n]||0; state.company.money+=c; s.fin.salaries-=c; }); L.speakers=[]; L.spkCosts={}; }
// en una liga nacional un speaker solo puede estar en una; en la World Series se pueden repetir los de las nacionales
export function spkBusy(s, key, sp){ const f=spkFs(sp); if(f && competesAnywhere(s,f.id)) return 'Compite en un line up';
  if(isWS(key)) return null; const o=speakerKeyOf(s, sp.name, true); return (o && o!==key) ? 'Host de '+ldef(o).short : null; }
export function setSpeaker(key, name){
  const s=cur(); if(s.phase!=='pre') return; const L=s.leagues[key]; const list=spkList(L);
  const i=list.indexOf(name);
  if(i>=0){ const c=(L.spkCosts||{})[name]||0; state.company.money+=c; s.fin.salaries-=c; list.splice(i,1); delete L.spkCosts[name]; spkRecontract(s,key); pantalla.render(); return; }
  const sp=spkBy(name); if(!sp) return;
  const busy=spkBusy(s,key,sp); if(busy){ pantalla.toast(busy==='Compite en un line up' ? `${name} está en un line up como competidor: no puede ser host.` : `${name} ya es host de otra liga nacional.`); pantalla.render(); return; }
  if(list.length>=spkSlots(key)){ if(spkSlots(key)===1){ setSpeaker(key, list[0]); return setSpeaker(key, name); } pantalla.toast(`Ya tienes ${spkSlots(key)} speakers en ${ldef(key).name}. Quita uno primero.`); return; }
  if(state.company.money<sp.cost){ pantalla.toast(`No te llega: ${name} cobra ${money(sp.cost)}.`); pantalla.render(); return; }
  list.push(name); if(!L.spkCosts) L.spkCosts={}; L.spkCosts[name]=sp.cost; state.company.money-=sp.cost; s.fin.salaries+=sp.cost;
  spkRecontract(s,key); pantalla.render();
}
