import { cur, ponerSkipScrollRestore, state } from '../../juego/nucleo/estado.js'
import { load } from '../../juego/nucleo/guardado.js'
import { render } from './interfaz.js'
import { PC_PAGE, PC_TAB } from '../pc.js'
import { cerrarEspectaculo, espectaculo } from '../../componentes/shows/espectaculo'
import { openFMSShow } from '../../componentes/shows/jornada/jornada'
import { openRBShow } from '../../componentes/shows/torneo/torneo'

/* ---------- sesión: al refrescar la página se vuelve a la misma partida, pantalla y pestaña ---------- */
// vive en sessionStorage: dura lo que dure la pestaña. Al cerrar el juego y abrirlo otra vez se empieza en el menú.
export const SESION_KEY='fms_ceo_sesion';
// ajustes de pantalla que son de usar y tirar (avisos pendientes, estado del guardado…)
export const SESION_FUERA=['slot','devStats','saveFailed','lastSave','importSlot'];
export function sesionUi(){
  return Object.fromEntries(Object.entries(state.ui).filter(([k,v])=> !SESION_FUERA.includes(k) && (['string','number','boolean'].includes(typeof v) || /^(draft|wsd)_/.test(k)))); }
export function guardarSesion(){
  const s=cur();
  const d={slot:state.ui.slot||null, partida:!!state.company, view:state.view, ui:sesionUi(), tab:PC_TAB, page:PC_PAGE, y:window.scrollY, show:espectaculo(),
    cruces: s&&s.leagues ? Object.fromEntries(Object.entries(s.leagues).map(([k,L])=>[k,!!L.manual])) : {}};
  try{ sessionStorage.setItem(SESION_KEY, JSON.stringify(d)); }catch(e){ console.warn('No se pudo guardar la sesión', e); } }
export function leerSesion(){ try{ return JSON.parse(sessionStorage.getItem(SESION_KEY)||'null'); }catch(e){ return null; } }
// devuelve true si se ha podido volver a donde estaba
export function restaurarSesion(){
  const d=leerSesion(); if(!d || !d.slot && !d.partida && !(d.ui&&d.ui.menuMode)) return false;
  if(d.partida && !load(d.slot, true)) return false;
  state.ui={...state.ui, ...d.ui, slot:d.slot};
  Object.assign(PC_TAB, d.tab); Object.assign(PC_PAGE, d.page);
  if(!d.partida){ render(); return true; }
  state.view=d.view||{name:'dashboard',params:{}};
  // al cargar una partida los cruces pasan a «a mano»: aquí se respeta lo que había elegido
  Object.entries(d.cruces||{}).forEach(([k,v])=>{ const L=cur().leagues[k]; if(L && !L.finished) L.manual=v; });
  ponerSkipScrollRestore(true); render();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ window.scrollTo(0, d.y||0); if(d.show) restaurarShow(d.show); }));
  return true; }
// torneos: si ya se había jugado, se enseña el cuadro completo; si no, se repite el sorteo con los mismos cruces
export function restaurarShow(sh){
  try{ if(sh.kind==='fms') openFMSShow(sh.key, sh.j, sh); else if(sh.kind==='ko') openRBShow(sh.key, ['play','done'].includes(sh.phase)); }
  catch(e){ console.error(e); cerrarEspectaculo(); } }
