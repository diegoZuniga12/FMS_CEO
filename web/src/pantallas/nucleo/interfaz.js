import { nextTick } from 'vue'
import BarraSuperior from '../../componentes/BarraSuperior.vue'
import { udef } from '../../juego/competiciones/under.js'
import { INTL, LEAGUE_THEME, SANDBOX_MONEY, isWS, ldef } from '../../juego/datos/constantes.js'
import { _skipScrollRestore, cur, ponerSkipScrollRestore, state } from '../../juego/nucleo/estado.js'
import { save } from '../../juego/nucleo/guardado.js'
import { isSandbox } from '../../juego/nucleo/partida.js'
import { montar, vaciar } from '../../vue/montaje'
import { repintar } from '../../vue/juego'
import { PC_TAB } from '../pc.js'
import { espectaculo } from '../../componentes/shows/espectaculo'
import { Texto } from '../../componentes/comunes/Texto'
import { tutTick } from '../../componentes/eventos/tutorial-pendiente'
import { showTutorial } from '../../componentes/eventos/ventanas'
import { vistaActual } from './vistas.js'
import { tintaSobre } from '../../componentes/comunes/color-liga'

/* =========================================================================
   RENDER
========================================================================= */
export function goto(name, params){ params=params||{}; if(name==='league' && state.company && !state.company.tutLU && cur() && cur().phase==='pre' && !isWS(params.key)){ state.company.tutLU=true; setTimeout(()=>showTutorial('lineup'), 260); } if(name==='league' && !params.from) params.from = state.view.name==='league' ? (state.view.params.from||'leagues') : state.view.name; Object.keys(PC_TAB).forEach(k=>delete PC_TAB[k]); state.view={name, params}; ponerSkipScrollRestore(true); render(); }
export function themeEl(el, key){
  const uc = /^fu_/.test(key||'') ? ldef(key.slice(3)).badge : (/^u_/.test(key||'') && typeof udef==='function' && udef(key) ? udef(key).color : null);
  const t = LEAGUE_THEME[key] || (uc ? {red:uc, bright:`color-mix(in srgb, ${uc} 70%, #fff)`, dark:`color-mix(in srgb, ${uc} 60%, #000)`} : (/^rb_/.test(key||'') ? LEAGUE_THEME.redbull : {red:'#e2101f', bright:'#ff2436', dark:'#7a0a13'}));
  el.style.setProperty('--red',t.red); el.style.setProperty('--red-bright',t.bright); el.style.setProperty('--red-dark',t.dark); el.style.setProperty('--sobre-red',tintaSobre(t.red));
}
export function applyViewTheme(){
  const el=document.documentElement; let key=null;
  if(state.view.name==='league') key=state.view.params.key;
  if(state.view.name==='intl') key=INTL.key;
  if(state.view.name==='redbull') key='redbull';
  const t=key? LEAGUE_THEME[key] : null;
  if(t){ el.style.setProperty('--red',t.red); el.style.setProperty('--red-bright',t.bright); el.style.setProperty('--red-dark',t.dark); el.style.setProperty('--sobre-red',tintaSobre(t.red)); }
  else { el.style.removeProperty('--red'); el.style.removeProperty('--red-bright'); el.style.removeProperty('--red-dark'); el.style.removeProperty('--sobre-red'); }
}
// foco, cursor y desplazamiento de antes de repintar, para dejarlos igual después
function recordarFoco(){
  const el=document.activeElement; if(!el || !el.id || !document.getElementById('app').contains(el)) return ()=>{};
  const {id}=el, marca=typeof el.selectionStart==='number' ? [el.selectionStart, el.selectionEnd] : null;
  return ()=>{ const nuevo=document.getElementById(id); if(!nuevo || nuevo===document.activeElement) return;
    nuevo.focus(); if(marca && nuevo.setSelectionRange){ try{ nuevo.setSelectionRange(...marca); }catch(e){ /* ese tipo de campo no tiene cursor */ } } };
}
function recordarScroll(){
  const y=window.scrollY, lista=document.querySelector('.pick-grid'), yLista=lista ? lista.scrollTop : null;
  return ()=>{ window.scrollTo(0,y); const nueva=document.querySelector('.pick-grid'); if(nueva && yLista!=null) nueva.scrollTop=yLista; };
}
// al cambiar de pantalla (no al repintar la misma) entra con una animación
let vistaAnterior=null;
function animarEntrada(app, clave){
  if(clave===vistaAnterior) return;
  vistaAnterior=clave; app.classList.remove('view-enter'); void app.offsetWidth; app.classList.add('view-enter');
}
async function pintar(){
  const app=document.getElementById('app');
  const clave=[state.company?'g':'m', state.view.name, JSON.stringify(state.view.params||{}), state.ui.menuMode||'', state.ui.slot||''].join('|');
  applyViewTheme();
  repintar();
  montar(document.getElementById('topbar'), BarraSuperior);
  const {componente, props}=vistaActual();
  montar(app, componente, props, clave);
  animarEntrada(app, clave);
  await nextTick();   // Vue termina de pintar antes de que se vea nada
}
export function render(){
  const devolverFoco=recordarFoco(), devolverScroll=recordarScroll();
  const desdeArriba=_skipScrollRestore; ponerSkipScrollRestore(false);
  if(isSandbox() && state.company.money<SANDBOX_MONEY/2) state.company.money=SANDBOX_MONEY;
  if(state.company) save();
  requestAnimationFrame(async ()=>{
    await pintar();
    devolverFoco(); tutTick();
    if(desdeArriba) window.scrollTo(0,0); else devolverScroll();
  });
}
export let _toastTimer=null;
export function toast(msg){
  if(espectaculo()) return;   // durante el espectáculo manda la línea de estado
  let el=document.getElementById('toast');
  if(!el){ el=document.createElement('div'); el.id='toast'; el.className='toast'; el.setAttribute('role','status'); document.body.appendChild(el); }
  montar(el, Texto, {t:msg}); el.style.display='block'; el.classList.remove('t-in'); void el.offsetWidth; el.classList.add('t-in');
  clearTimeout(_toastTimer); _toastTimer=setTimeout(()=>{ el.style.display='none'; }, 3200);
}
export function closeModal(){ vaciar(document.getElementById('modalRoot')); document.body.classList.remove('noscroll'); }
export function liberarFondo(){ document.body.classList.remove('noscroll'); }
