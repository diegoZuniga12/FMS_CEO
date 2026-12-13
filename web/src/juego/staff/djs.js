import { INTL, LEAGUES, isWS, ldef, natKeys } from '../datos/constantes.js'
import { isForeign } from '../datos/estilos.js'
import { EXTRA_IMG } from '../datos/imagenes.js'
import { cur, fby, fname, state } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { pantalla } from '../nucleo/puente.js'
import { toggleSign } from '../simulacion/pretemporada.js'
import { spkRecontract } from './hosts.js'

/* =========================================================================
   DJs: uno por liga (obligatorio). Pasiva completa en su país, a la mitad fuera.
   En la World Series se pueden repetir y en WS / Internacional aplican su pasiva completa.
========================================================================= */
export var DJS=[
  {name:'Dj Verse',     cost:10000, country:'España',    fx:'verse',     v:1,    vf:0.5,  txt:'Los competidores que descendieron pueden volver a la liga; la polémica les da +{h} de hype y +{f} de fama'},
  {name:'Dj Atenea',    cost:2500,  country:'Chile',     fx:'streamneg', v:0.05, vf:0.07, txt:'Si un streamer habla mal de la jornada, la plantilla solo pierde un {m} de hype (en vez de un 10%)'},
  {name:'DJ Enfabeats', cost:1500,  country:'Chile',     fx:'ryker',     v:0.04, vf:0.02, txt:'{p} de probabilidad de Minutazos de Ryker'},
  {name:'Pacha One',    cost:1500,  country:'Argentina', fx:'ytmoney',   v:0.15, vf:0.07, txt:'Beats sin copyright: {p} de ganancias por visitas de YouTube'},
  {name:'Zone',         cost:5000,  country:'Argentina', fx:'refuse',    v:0.10, vf:0.05, txt:'Un {m} menos de probabilidad de que un competidor rechace estar en la liga'},
  {name:'Vshe',         cost:2000,  country:'México',    fx:'ryker',     v:0.04, vf:0.02, txt:'{p} de probabilidad de Minutazos de Ryker'},
  {name:'DJ Dmandado',  cost:5000,  country:'Perú',      fx:'mvphype',   v:20,   vf:10,   txt:'El MVP de cada jornada gana +{n} de hype'},
  {name:'JBeat',        cost:2000,  country:'Colombia',  fx:'spons',     v:0.06, vf:0.03, txt:'{p} de ganancias de los patrocinadores'},
  {name:'DJ RatRace',   cost:500,   country:'Colombia',  fx:'fcost',     v:0.04, vf:0.02, txt:'Los freestylers extranjeros cuestan un {m} menos'},
  {name:'Dj Ozetak',    cost:900,   country:'España',    fx:'exptb',     v:0.10, vf:0.05, txt:'{p} de PTB en las batallas de exhibición'},
  {name:'Dj Affair',    cost:1500,  country:'España',    fx:'locptb',    v:0.08, vf:0.04, txt:'{p} de PTB para los competidores locales'},
  {name:'Dj Sonicko',   cost:1000,  country:'México',    fx:'forptb',    v:0.08, vf:0.04, txt:'{p} de PTB para los competidores extranjeros'},
];
export function djBy(n){ return DJS.find(x=>x.name===n); }
export function djImg(d){ const k='dj_'+d.name.toLowerCase().replace(/[^a-z]/g,''); return (typeof EXTRA_IMG!=='undefined' && EXTRA_IMG[k]) || null; }
export function djLocal(d, key){
  if(key===INTL.key || isWS(key)) return true;
  const def=ldef(key); if(!def || !def.countries) return true;
  if(def.countries.includes(d.country)) return true;
  if(key==='fms_caribe') return !LEAGUES.some(l=>l.countries.includes(d.country));   // sin liga nacional propia = local en Caribe
  return false;
}
export function djAmt(d, key){ return djLocal(d,key) ? d.v : d.vf; }
export function djTxt(d, key){ const a=djAmt(d,key); const pc=x=>(Math.round(x*1000)/10).toLocaleString('es-ES')+'%';
  return d.txt.replace('{p}','+'+pc(a)).replace('{m}',pc(a)).replace('{n}',String(a)).replace('{h}',String(Math.round(20*a))).replace('{f}',String(Math.round(6*a))); }
export function djOf(s, key){ if(!s) return null; if(key===INTL.key) return (s.intl && s.intl.dj) || null; const L=s.leagues && s.leagues[key]; return (L && L.dj) || null; }
export function djVal(key, fx){ const s=cur(); const n=djOf(s,key); const d=n && djBy(n); return (d && d.fx===fx) ? djAmt(d,key) : 0; }
// PTB extra (en puntos de nivel: +4% de PTB ≈ +3 de nivel)
export function djLv(key, id, ex){ const f=fby(id); if(!f) return 0; const s=cur(); let v=0;
  if(ex) v+=djVal(key,'exptb');
  const local = key===INTL.key ? !!(s.intl && s.intl.sede && f.country===s.intl.sede) : !isForeign(f,key);
  v += local ? djVal(key,'locptb') : djVal(key,'forptb');
  return v*75; }
export function lvFn(key, base, ex){ const fn=id=> (base||0) + djLv(key, id, ex); fn.key=key; return fn; }
export function djBusy(s, key, d){ if(isWS(key)) return null; const o=natKeys(s).find(k=>k!==key && s.leagues[k] && s.leagues[k].dj===d.name); return o ? 'DJ de '+ldef(o).short : null; }
export function djRefund(s, L){ if(L && L.dj){ const c=L.djCost||0; state.company.money+=c; s.fin.salaries-=c; djVerseOff(s, L); L.dj=null; L.djCost=0; } }
// Dj Verse: al quitarlo, los que habían descendido y volvieron salen del line up
export function djVerseOff(s, L){ const back=L.competitors.filter(id=>L.blocked.includes(id)); back.forEach(id=>{ toggleSign(L.key, id, true); });
  if(back.length) pantalla.toast(`Sin Dj Verse, ${back.map(fname).join(', ')} no puede${back.length>1?'n':''} volver: ${back.length>1?'salen':'sale'} del line up.`); }
export function isBlocked(L, id){ return L.blocked.includes(id) && !(djVal(L.key,'verse')>0); }
export function setDJ(key, name){
  const s=cur(); if(s.phase!=='pre') return; const L=s.leagues[key];
  if(L.dj===name){ djRefund(s, L); spkRecontract(s,key); pantalla.render(); return; }
  const d=djBy(name); if(!d) return;
  const busy=djBusy(s,key,d); if(busy){ pantalla.toast(`${name} ya es el DJ de otra liga nacional.`); return; }
  const prev=L.dj; const back=state.company.money + (prev ? (L.djCost||0) : 0);
  if(back<d.cost){ pantalla.toast(`No te llega: ${name} cobra ${money(d.cost)}.`); return; }
  if(prev) djRefund(s, L);
  L.dj=name; L.djCost=d.cost; state.company.money-=d.cost; s.fin.salaries+=d.cost;
  spkRecontract(s,key); pantalla.render();
}
/* ---- DJ del Internacional: uno de los DJs de tus ligas ---- */
export function intlDjCands(s){ return [...new Set(natKeys(s).map(k=>s.leagues[k].dj).filter(n=>n && djBy(n)))]; }
