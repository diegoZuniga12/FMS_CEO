import { ascLeagueInit, ascSetup } from '../competiciones/ascenso.js'
import { rbGenerateSchedule, rbSanitize, syncRealPool } from '../competiciones/red-bull.js'
import { under2Generate, underGenerate } from '../competiciones/under.js'
import { LEAGUES, WS, isWS, maxLeagues, natKeys } from '../datos/constantes.js'
import { mergeCustoms } from './competidores-propios.js'
import { LZ, STORAGE_KEY, clearUiDrafts, state } from './estado.js'
import { checkAchievements } from './logros.js'
import { mundo } from './ganchos.js'
import { borrarMundo, escribirMundo, escribirMundoPoco, leerMundo, mundoPendiente } from './guardado-mundo.js'
import { isPandemic } from './partida.js'
import { pantalla } from './puente.js'
import { preselectRoster } from '../simulacion/pretemporada.js'
import { fmtRepair } from '../simulacion/simulacion.js'
import { jdBy } from '../staff/jurados.js'

/* ---- slots de guardado (3) ---- */
export const SLOTS=[1,2,3];
export function slotKey(n){ return 'fms_ceo_slot_'+n; }
export function slotMetaKey(n){ return 'fms_ceo_slotmeta_'+n; }
export function saveStr(d){ return JSON.stringify(d, (k,v)=> (k==='img' && typeof v==='string' && (v.startsWith('data:') || v.startsWith('img/'))) ? undefined : v); }   // las fotos de los tuits se recuperan al pintar
export function metaOf(d){ const ss=d.seasons||[]; const last=ss[ss.length-1]||{};
  return {inf:!!(d.company&&(d.company.infinite||d.company.sbxWon)), mode:(d.company&&d.company.mode)||'empresario', name:(d.company&&d.company.name)||'FMS', stars:(d.company&&d.company.stars)||0, money:(d.company&&d.company.money)||0, year:last.year||null, seasons:ss.length, phase:last.phase||'pre', lost:!!(d.company&&d.company.lost), t:Date.now()}; }
export function slotMeta(n){ try{ const m=localStorage.getItem(slotMetaKey(n)); if(m) return JSON.parse(m);
    const d=readSlot(n); if(!d||!d.company) return null; const mm=metaOf(d); mm.t=null; return mm; }catch(e){ return null; } }
// GUARDADO por trozos: las temporadas antiguas (ya cerradas) se guardan una sola vez y comprimidas (LZ, ~10 veces menos);
// en el guardado principal solo van la empresa, los freestylers y las 2 últimas temporadas. Así guardar es rápido y caben cientos de temporadas.
export const LZ_TAG='LZ1:';
export function packSave(str){ try{ const c=LZ.compressToUTF16(str); if(c && c.length<str.length) return LZ_TAG+c; }catch(e){} return str; }
export function unpackSave(raw){ if(raw && raw.slice(0,4)===LZ_TAG){ const d=LZ.decompressFromUTF16(raw.slice(4)); if(d==null) throw new Error('save corrupto'); return d; } return raw; }
export function chunkKey(n,i){ return slotKey(n)+'_s'+i; }
export const _chunks={};   // slot -> Map(índice de temporada -> objeto ya guardado)
export function chunkMap(n){ return _chunks[n]||(_chunks[n]=new Map()); }
export function readSlot(n, track){ const raw=localStorage.getItem(slotKey(n)); if(!raw) return null; const d=JSON.parse(unpackSave(raw));
  if(d && d.v===2){ const olds=[]; for(let i=0;i<(d.nOld||0);i++){ const c=localStorage.getItem(chunkKey(n,i)); if(c==null) throw new Error('falta la temporada '+i); olds.push(JSON.parse(unpackSave(c))); }
    d.seasons=olds.concat(d.seasons||[]); if(track){ const m=chunkMap(n); m.clear(); olds.forEach((o,i)=>m.set(i,d.seasons[i])); } delete d.v; delete d.nOld; }
  // si el archivo del mundo está dañado, la partida se abre igual y el mundo vuelve a empezar
  try{ const w=d && leerMundo(n); if(w) Object.assign(d, w); }
  catch(e){ console.error(e); if(track) pantalla.toast('El mundo guardado estaba dañado: empieza de nuevo, pero tu empresa y tus temporadas siguen aquí.'); }
  return d; }
export function writeSlot(n, d, poco){
  if(poco) escribirMundoPoco(n, d.mundo, d.retirados, saveFailed); else escribirMundo(n, d.mundo, d.retirados);
  const ss=d.seasons||[]; const cut=Math.max(0, ss.length-2); const m=chunkMap(n);
  for(let i=0;i<cut;i++){ if(m.get(i)!==ss[i]){ localStorage.setItem(chunkKey(n,i), packSave(saveStr(ss[i]))); m.set(i, ss[i]); } }
  const main=saveStr({v:2, nOld:cut, company:d.company, freestylers:d.freestylers, _counter:d._counter, seasons:ss.slice(cut)});
  try{ localStorage.setItem(slotKey(n), main); }
  catch(e){ localStorage.setItem(slotKey(n), packSave(main)); }   // casi sin espacio: también se comprime lo principal
  try{ localStorage.setItem(slotMetaKey(n), JSON.stringify(metaOf(d))); localStorage.setItem('fms_ceo_lastslot', String(n)); }catch(e){} }
export function clearSlot(n){ try{ localStorage.removeItem(slotKey(n)); localStorage.removeItem(slotMetaKey(n)); borrarMundo(n); if(localStorage.getItem('fms_ceo_lastslot')===String(n)) localStorage.removeItem('fms_ceo_lastslot');
    for(let i=0;i<5000 && localStorage.getItem(chunkKey(n,i))!=null;i++) localStorage.removeItem(chunkKey(n,i)); }catch(e){} chunkMap(n).clear(); }
export function migrateSlots(){   // la partida de versiones antiguas pasa al slot 1
  try{ const old=localStorage.getItem(STORAGE_KEY); if(!old) return;
    if(!localStorage.getItem(slotKey(1))){ const d=JSON.parse(old); if(d && d.company){ localStorage.setItem(slotKey(1), old); localStorage.setItem(slotMetaKey(1), JSON.stringify(metaOf(d))); localStorage.setItem('fms_ceo_lastslot','1'); } }
    if(localStorage.getItem(slotKey(1))) localStorage.removeItem(STORAGE_KEY);
  }catch(e){} }
export const SBX_KEY='fms_ceo_sandbox_ok';
export function unlockSandbox(){ try{ localStorage.setItem(SBX_KEY,'1'); }catch(e){} }
export function sandboxUnlocked(){   // el Sandbox se gana llegando al modo infinito en una partida Empresario o Pandemia
  try{ if(localStorage.getItem(SBX_KEY)==='1') return true;
    for(const n of SLOTS){ const m=slotMeta(n); if(!m || m.mode==='sandbox') continue; let inf=m.inf;
      if(inf==null){ const d=readSlot(n); inf=!!(d&&d.company&&(d.company.infinite||d.company.sbxWon)); }
      if(inf){ unlockSandbox(); return true; } } }catch(e){}
  return false; }
// guardado automático: se agrupan los cambios y se escribe como mucho cada 1,5 s (y siempre al cerrar o salir de la app)
export let _saveT=null, _saveDirty=false;
export function save(){ _saveDirty=true; if(_saveT) return; _saveT=setTimeout(autoSave, 1500); }
export function flushSave(){ if(_saveT){ clearTimeout(_saveT); _saveT=null; } if(!state.company) return; if(_saveDirty || mundoPendiente()){ _saveDirty=false; saveNow(); } }
function autoSave(){ _saveT=null; if(!_saveDirty || !state.company) return; _saveDirty=false; saveNow(true); }
function saveFailed(){ if(!state.ui.saveFailed){ state.ui.saveFailed=true; setTimeout(pantalla.saveFailModal, 60); } }
export function saveNow(poco){
  try{
    if(!state.ui.slot) state.ui.slot=1;
    if(state.company && (state.company.infinite||state.company.sbxWon) && state.company.mode!=='sandbox') unlockSandbox();
    const dump = {company:state.company, freestylers:state.freestylers, seasons:state.seasons, _counter:state._counter, mundo:state.mundo, retirados:state.retirados};
    writeSlot(state.ui.slot, dump, poco);
    state.ui.saveFailed=false; state.ui.lastSave=Date.now();
    try{ checkAchievements(); }catch(e){}
  }catch(e){ saveFailed(); }
}
// refresco: se vuelve a una partida que ya estaba abierta, sin repetir avisos
export function load(n, refresco){
  flushSave(); clearUiDrafts();
  try{
    n=n||state.ui.slot||1;
    const d = readSlot(n, true); if(!d || !d.company) return false;
    state.company=d.company; state.freestylers=d.freestylers||[]; state.seasons=d.seasons||[]; state.mundo=d.mundo||null; state.retirados=d.retirados||[]; state._counter=d._counter||1; state.ui.slot=n;
    if(!state.company.tutLU && (state.seasons.length>1 || state.seasons.some(x=>Object.values(x.leagues||{}).some(L=>L.competitors&&L.competitors.length)))) state.company.tutLU=true;
    state.seasons.forEach((s,i)=>{ const last=i===state.seasons.length-1;
      if(last && s.phase==='pre' && (!s.rb || !s.rb.drawn)) rbGenerateSchedule(s, state.seasons.slice(0,i));
      if(last && !s.under && s.phase!=='done') underGenerate(s, s.phase==='live'?s.day+1:0);
      else if(!s.rb) s.rb={off:true};
      if(last) Object.values(s.leagues||{}).forEach(L=>{ if(!L.finished) L.manual=true; }); });
    syncRealPool(); mergeCustoms();
    { const ls=state.seasons[state.seasons.length-1]; if(ls){ Object.values(ls.leagues||{}).forEach(L=>{ if(L.judges) L.judges=L.judges.filter(n=>jdBy(n)); }); if(ls.intl && ls.intl.judges) ls.intl.judges=ls.intl.judges.filter(n=>jdBy(n)); } }   // jurados creados que ya se borraron
    state.seasons.forEach(fmtRepair);
    { const ls=state.seasons[state.seasons.length-1]; if(ls) rbSanitize(ls); if(ls && ls.phase==='live' && !ls.under2){ try{ under2Generate(ls, ls.day+1); }catch(e){ console.error(e); } } }
    mundo.alCargar();
    if(!refresco) setTimeout(()=>{ try{ pantalla.offerOfficialMerge(); }catch(e){ console.error(e); } }, 400);
    return true;
  }catch(e){ return false; }
}
export function newLeagueSeason(key, prev){
  const L={
    key, competitors:[], contracts:{}, dates:[], rounds:[], played:0, finished:false,
    hype:0, lastEventDay:-14, finalStandings:[], relegated:[],
    blocked: prev && prev.leagues[key] ? (prev.leagues[key].relegated||[]).slice() : [],
    prevRoster: prev && prev.leagues[key] ? (prev.leagues[key].competitors||[]).slice() : [],
    prevHype: prev && prev.leagues[key] ? prev.leagues[key].hype : null,
    income:0, manual: true, confirmed:{}
  };
  ascLeagueInit(L, key, prev);
  return L;
}
export function newSeason(prev){
  const year = prev ? prev.year+1 : 2027;
  const limit = maxLeagues(state.company.stars);
  const keys = prev ? [...natKeys(prev).slice(0, limit), ...(prev.activeKeys.includes(WS.key) && state.company.stars>=5 ? [WS.key] : [])] : [LEAGUES[0].key];
  const leagues = {}; keys.forEach(k=> leagues[k]=newLeagueSeason(k, prev));
  const season = {
    number: prev? prev.number+1 : 1, year, phase:'pre', day:0, format: prev && (prev.format==='long' || (prev.format==='ws' && (state.company.stars||0)>=4 && !isPandemic()) || (prev.format==='f11' && (state.company.stars||0)>=2 && !isPandemic())) ? prev.format : 'short',
    activeKeys: keys, leagues,
    intlEnabled: !!(prev && prev.intlEnabled && keys.filter(k=>!isWS(k)).length>=4),
    intl:{date:null, sede:null, played:false, bracket:null, qualifiers:[], champion:null, runnerUp:null, third:null, fourth:null},
    defendingChampion: prev ? (prev.intl.champion || prev.defendingChampion || null) : null,
    log:[], fin:{salaries:0, income:0, production:0},
    repStart: state.company.reputation, starsStart: state.company.stars, moneyStart: state.company.money,
    summary:null,
    skipUnder: prev && prev.skipUnderSet ? !!prev.skipUnder : true, skipUnderSet: !!(prev && prev.skipUnderSet),
    asc: prev && prev.asc ? {mode: (prev.asc.mode==='under' && (state.company.stars||0)<1) ? 'off' : prev.asc.mode, vom: !!prev.asc.vom} : {mode:'off', vom:false}, ascPts:{}
  };
  rbGenerateSchedule(season, state.seasons.slice()); underGenerate(season, 0);
  return season;
}
export function ensureLeague(s, key){ if(!s.leagues[key]){ const prev = state.seasons[state.seasons.length-2]; s.leagues[key]=newLeagueSeason(key, prev); if(s.phase==='pre' && !isWS(key)){ preselectRoster(s,key); ascSetup(s,key); } } return s.leagues[key]; }
export function lastSlot(){ try{ const n=parseInt(localStorage.getItem('fms_ceo_lastslot'),10); if(SLOTS.includes(n) && slotMeta(n)) return n; }catch(e){} const f=SLOTS.find(n=>slotMeta(n)); return f||null; }
// otros módulos no pueden reasignar estas variables directamente
export function ponerSaveTimer(valor){ _saveT=valor; return valor; }
export function ponerSaveDirty(valor){ _saveDirty=valor; return valor; }
