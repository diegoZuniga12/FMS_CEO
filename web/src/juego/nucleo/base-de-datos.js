import { MFU_ES, MFU_INT } from '../competiciones/under.js'
import { nrm } from '../datos/constantes.js'
import { defaultStyle } from '../datos/estilos.js'
import { REAL_PRESET } from '../datos/generador-freestylers.js'
import { customFS, saveCustomFS, uniqName } from './competidores-propios.js'
import { state } from './estado.js'
import { presetPhoto } from './plantel.js'
import { pantalla } from './puente.js'
import { JUDGES } from '../staff/jurados.js'

/* =========================================================================
   BASE DE DATOS DE COMPETIDORES (menú principal): ver, editar, añadir y borrar.
   Los cambios valen para las partidas nuevas; los añadidos entran también en tus partidas.
========================================================================= */
export const DBE_KEY='fms_ceo_db_edits';
export var _DBE=null;
 export function dbEditsC(){ if(!_DBE) _DBE=dbEdits(); return _DBE; }
export function fsMfuDef(name){ return MFU_ES.includes(name) || MFU_INT.includes(name); }
export function fsFlag(f, k){ if(!f) return false; if(f.custom){ const c=customFS().find(x=>x.cid===f.cid); const v=c && c[k]; return v!=null ? !!v : k==='rb'; }
  const e=dbEditsC()[f.name]; if(e && e[k]!=null) return !!e[k]; return k==='rb' ? true : fsMfuDef(f.name); }
export function dbEdits(){ try{ return JSON.parse(localStorage.getItem(DBE_KEY)||'{}')||{}; }catch(e){ return {}; } }
export function saveDbEdits(o){ _DBE=null; try{ localStorage.setItem(DBE_KEY, JSON.stringify(o)); }catch(e){ pantalla.toast('No se pudo guardar (almacenamiento lleno).'); } }
export function dbList(){ const E=dbEdits(); const out=[];
  Object.entries(REAL_PRESET).forEach(([country,list])=>list.forEach(([name,nivel,fama])=>{ const e=E[name]||{};
    out.push({key:'p:'+name, name, country, nivel:e.nivel!=null?e.nivel:nivel, fama:e.fama!=null?e.fama:fama, style:e.style||defaultStyle(name), photo:presetPhoto(name), edited:!!E[name], mfu:e.mfu!=null?e.mfu:fsMfuDef(name), rb:e.rb!=null?e.rb:true, base:{nivel, fama, style:defaultStyle(name), mfu:fsMfuDef(name), rb:true}}); }));
  customFS().forEach(c=>out.push({key:'c:'+c.cid, name:c.name, country:c.country, nivel:c.nivel||50, fama:c.fama||50, style:c.style, photo:c.photo||null, custom:true, cid:c.cid, mfu:!!c.mfu, rb:c.rb!=null?!!c.rb:true}));
  return out; }
export function dbSave(){ const d=state.ui.dbE; if(!d) return; const all=dbList();
  if(d.key==='new' || d.key.startsWith('c:')){
    const cid=d.key.startsWith('c:')?d.key.slice(2):null; const old0=cid?((customFS().find(x=>x.cid===cid)||{}).name||''):'';
    let name=(d.name||'').trim(); if(!name){ pantalla.toast('Ponle un nombre.'); return; }
    if(!(cid && nrm(name.replace(/\u200b/g,''))===nrm(old0.replace(/\u200b/g,'')))) name=uniqName(name.replace(/\u200b/g,''), {cid, oldName:old0}); else name=old0; d.name=name;
    const list=customFS();
    if(cid){ const c=list.find(x=>x.cid===cid); if(!c) return; Object.assign(c,{name, country:d.country, style:d.style, photo:d.photo||null, nivel:d.nivel, fama:d.fama, mfu:!!d.mfu, rb:d.rb!==false}); }
    else list.push({name, country:d.country, style:d.style, photo:d.photo||null, nivel:d.nivel, fama:d.fama, mfu:!!d.mfu, rb:d.rb!==false, cid:'cu'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)});
    saveCustomFS(list); pantalla.toast(cid?`${name} actualizado.`:`${name} añadido: aparecerá en tus partidas.`);
  } else { const name=d.key.slice(2); const f=all.find(x=>x.key===d.key); const E=dbEdits();
    if(d.nivel===f.base.nivel && d.fama===f.base.fama && d.style===f.base.style && !!d.mfu===f.base.mfu && d.rb!==false) delete E[name]; else E[name]={nivel:d.nivel, fama:d.fama, style:d.style, mfu:!!d.mfu, rb:d.rb!==false};
    saveDbEdits(E); pantalla.toast(`${name} actualizado para las partidas nuevas.`); }
  dbSaveJudgePart(d); state.ui.dbE=null; pantalla.closeModal(); pantalla.render(); }
export function dbRestore(name){ const E=dbEdits(); delete E[name]; saveDbEdits(E); state.ui.dbE=null; pantalla.closeModal(); pantalla.toast(`${name} vuelve a sus valores originales.`); pantalla.render(); }
/* ---------- jurados creados por ti (solo desde la base de datos del menú inicial) ---------- */
export const CJD_KEY='fms_ceo_custom_jd';
export function customJD(){ try{ return JSON.parse(localStorage.getItem(CJD_KEY)||'[]')||[]; }catch(e){ return []; } }
export function saveCustomJD(l){ try{ localStorage.setItem(CJD_KEY, JSON.stringify(l)); }catch(e){ pantalla.toast('No se pudo guardar (almacenamiento lleno).'); } applyCustomJudges(); }
export function applyCustomJudges(){ for(let i=JUDGES.length-1;i>=0;i--) if(JUDGES[i].custom) JUDGES.splice(i,1);
  customJD().forEach(c=>{ if(JUDGES.some(j=>nrm(j.name)===nrm(c.name))) return; const j={name:c.name, cost:Math.max(0,+c.cost||0), likes:(c.likes||[]).slice(0,2), custom:true, jid:c.jid};
    if(!c.fs){ j.country=c.country; j.photo=c.photo||null; } JUDGES.push(j); }); }
export function builtinJudge(name){ return JUDGES.find(j=>!j.custom && nrm(j.name)===nrm(name)); }
export function dbSaveJudgePart(d){ if(d.jd==null || d.key==='new') return; const name=(d.key.startsWith('c:') ? (d.name||'').trim() : d.key.slice(2)); if(builtinJudge(name)) return;
  let l=customJD(); const old=d.origName||name; l=l.filter(x=>!(x.fs && (nrm(x.name)===nrm(old) || nrm(x.name)===nrm(name))));
  if(d.jd){ const lk=d.jdLikes[0]===d.jdLikes[1] ? [d.jdLikes[0]] : d.jdLikes.slice(0,2); l.push({jid:'jd'+Date.now().toString(36), fs:true, name, likes:lk, cost:Math.max(0,Math.round(+d.jdCost||0))}); }
  saveCustomJD(l); }
export function dbJdSave(){ const d=state.ui.dbJ; if(!d) return; const name=(d.name||'').trim(); if(!name){ pantalla.toast('Ponle un nombre.'); return; }
  const l=customJD(); const me=l.find(x=>x.jid===d.jid);
  const nm2=(me && nrm(me.name.replace(/\u200b/g,''))===nrm(name)) ? me.name : uniqName(name, {jid:me&&me.jid});
  const lk=d.likes[0]===d.likes[1]?[d.likes[0]]:d.likes.slice(0,2); const o={name:nm2, country:d.country, photo:d.photo||null, cost:Math.max(0,Math.round(+d.cost||0)), likes:lk, fs:false};
  if(me) Object.assign(me,o); else l.push(Object.assign({jid:'jd'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)}, o));
  saveCustomJD(l); state.ui.dbJ=null; pantalla.closeModal(); pantalla.toast(me?`${name} actualizado.`:`${name} creado: ya puedes ponerlo de jurado en tus ligas.`); pantalla.render(); }
