import { nrm } from '../datos/constantes.js'
import { randHype } from '../datos/generador-freestylers.js'
import { STREAMERS } from '../datos/streamers.js'
import { customJD, dbList } from './base-de-datos.js'
import { state, uid } from './estado.js'
import { pantalla } from './puente.js'
import { DJS } from '../staff/djs.js'
import { SPEAKERS } from '../staff/hosts.js'
import { JUDGES } from '../staff/jurados.js'

export var CUSTOM_KEY='fms_ceo_custom_fs';
export function customFS(){ let l; try{ l=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'[]'); }catch(e){ return []; }
  let ch=false; l.forEach(c=>{ if(!c.cid){ c.cid='cu'+Date.now().toString(36)+Math.random().toString(36).slice(2,7); ch=true; } }); if(ch) saveCustomFS(l); return l; }
export function mergeCustoms(){   // une los competidores creados con la partida (por id estable; si se renombraron, se actualizan)
  fixCustomNames();
  customFS().forEach(c=>{ if((state.retirados||[]).some(f=>f.cid===c.cid)) return; const low=c.name.toLowerCase();
    let g=state.freestylers.find(f=>f.cid===c.cid) || state.freestylers.find(f=>f.custom && !f.cid && f.name.toLowerCase()===low);
    if(g){ g.cid=c.cid; if(g.name.toLowerCase()!==low && !state.freestylers.some(f=>f!==g && f.name.toLowerCase()===low)) g.name=c.name; if(c.photo) g.photo=c.photo; return; }
    if((state.company && state.company.mergedCids||[]).includes(c.cid)) return;   // ya se fusionó con el oficial en esta partida
    if(!state.freestylers.some(f=>f.cid===c.cid || (f.custom && nrm(f.name)===nrm(c.name)))) state.freestylers.push(customToF(c)); }); }
/* ---- competidores creados que ahora son oficiales: pasar su historial al oficial ---- */
export function fsHistBlob(){ return JSON.stringify([state.seasons, state.company]); }
export function fsHasHistory(id, blob){ return (blob||fsHistBlob()).includes('"'+id+'"'); }
export function replaceIdDeep(o, a, b){
  if(Array.isArray(o)){ for(let i=0;i<o.length;i++){ if(o[i]===a) o[i]=b; else if(o[i] && typeof o[i]==='object') replaceIdDeep(o[i],a,b); } return; }
  if(!o || typeof o!=='object') return;
  Object.keys(o).forEach(k=>{ let v=o[k]; if(v===a) v=b; else if(v && typeof v==='object') replaceIdDeep(v,a,b);
    if(k===a){ delete o[k]; if(!(b in o)) o[b]=v; } else o[k]=v; }); }
export function fsTransfer(from, to){   // el historial (temporadas, palmarés, MVPs, fichajes…) pasa a "to"; sus estadísticas no cambian
  replaceIdDeep(state.seasons, from.id, to.id); replaceIdDeep(state.company, from.id, to.id); if(state.mundo) replaceIdDeep(state.mundo, from.id, to.id);
  ['trf','salUp','lastB','streak'].forEach(k=>{ if(from[k]!=null && to[k]==null) to[k]=from[k]; }); }
export function officialClashes(){
  if(!state.company) return []; const seen=state.company.mergeSeen||[]; const blob=fsHistBlob(); const base=n=>nrm(String(n).replace(/​/g,'')).trim();
  return state.freestylers.filter(c=>c.custom && c.cid && !seen.includes(c.cid) && fsHasHistory(c.id, blob)).map(c=>{
    const o=state.freestylers.find(f=>!f.custom && base(f.name)===base(c.name) && !fsHasHistory(f.id, blob)); return o ? {c, o} : null; }).filter(Boolean); }
export function saveCustomFS(list){ try{ localStorage.setItem(CUSTOM_KEY, JSON.stringify(list)); }catch(e){ pantalla.toast('No se pudo guardar el competidor (almacenamiento lleno).'); } }
export function customToF(c){ const nv=c.nivel||50, fm=c.fama||50; return {id:uid('f'), name:c.name, country:c.country, nivel:nv, fama:fm, hype:randHype(fm), style:c.style, photo:c.photo||null, custom:true, cid:c.cid}; }
export var CUSTOM_COUNTRIES=['España','Argentina','México','Chile','Perú','Colombia','Uruguay','Venezuela','Cuba','Puerto Rico','República Dominicana','Panamá','Costa Rica','Guatemala','Honduras','El Salvador','Nicaragua','Ecuador','Bolivia','Paraguay','EEUU'];
/* ---- modo editor ---- */
export function edList(){   // con partida: todos los freestylers de la partida; sin partida: solo los creados por ti
  if(state.company) return state.freestylers.filter(f=>!f.plaza);
  return customFS().map((c,i)=>({id:'c'+i, name:c.name, country:c.country, style:c.style, photo:c.photo, nivel:50, fama:50, hype:50, custom:true, _base:true}));
}
export function edFind(id){ return edList().find(f=>f.id===id); }
/* nombres de los creados por ti: si coinciden con un competidor, jurado, DJ, host o streamer que ya existe, se les añade
   una marca invisible (​) para que el juego los trate como personas distintas (fotos, jurados, fichajes…) aunque se vean igual */
export function nameTaken(name, self){ const n=nrm(name); self=self||{};
  if(dbList().some(f=>nrm(f.name)===n && !(self.cid && f.cid===self.cid))) return true;
  if((state.freestylers||[]).some(f=>nrm(f.name)===n && !(self.cid && f.cid===self.cid))) return true;
  if(JUDGES.some(j=>nrm(j.name)===n && !(self.jid && j.jid===self.jid) && !(j.custom && self.cid && (customJD().find(c=>c.jid===j.jid)||{}).fs && nrm(j.name)===nrm(self.oldName||'')))) return true;
  if(DJS.some(d=>nrm(d.name)===n) || SPEAKERS.some(x=>nrm(x.name)===n) || Object.values(STREAMERS).some(x=>nrm(x.name)===n)) return true;
  return false; }
export function uniqName(name, self){ let out=name; let g=0; while(nameTaken(out, self) && g++<20) out+='​'; return out; }
export function fixCustomNames(){ try{ const l=customFS(); let ch=false;
    l.forEach(c=>{ const clash = dbList().some(f=>!f.custom && nrm(f.name)===nrm(c.name)) || JUDGES.some(j=>!j.custom && nrm(j.name)===nrm(c.name)) || DJS.some(d=>nrm(d.name)===nrm(c.name)) || SPEAKERS.some(x=>nrm(x.name)===nrm(c.name)) || Object.values(STREAMERS).some(x=>nrm(x.name)===nrm(c.name));
      if(clash){ const old=c.name; c.name=uniqName(c.name, {cid:c.cid}); if(c.name!==old){ ch=true; (state.freestylers||[]).forEach(f=>{ if(f.cid===c.cid) f.name=c.name; }); } } });
    if(ch) saveCustomFS(l); }catch(e){ console.error(e); } }
