import { ponerSkipScrollRestore, state } from '../juego/nucleo/estado.js'
import { render } from './nucleo/interfaz.js'
import { espectaculo } from '../componentes/shows/espectaculo'

/* =========================================================================
   PC: pestañas y páginas en lugar de listas con scroll (en móvil no se usan)
========================================================================= */
export const PC_MQ=window.matchMedia('(min-width:900px) and (min-height:601px), (min-width:900px) and (hover:hover) and (pointer:fine) and (min-height:500px)');
export const PC_TAB={}, PC_PAGE={};   // solo en memoria: no van a la partida guardada
export function isPC(){ return PC_MQ.matches; }
export function pcSetTab(id, k){ PC_TAB[id]=k; ponerSkipScrollRestore(true); render(); }
export function pcSetPage(id, p){ PC_PAGE[id].p=p; render(); }
// con una partida abierta la navegación va a la izquierda (carril.css): quita ancho, pero ya no hay barra arriba
const ALTO_BARRA=55, CARRIL=200, CARRIL_ESTRECHO=64, VENTANA_ESTRECHA=1180;
const conCarril=()=> isPC() && !!state.company;
export function anchoCarril(){ return conCarril() ? (window.innerWidth<=VENTANA_ESTRECHA ? CARRIL_ESTRECHO : CARRIL) : 0; }
export function altoLibre(){ return window.innerHeight + (conCarril() ? ALTO_BARRA : 0); }   // los cálculos de cada pantalla descuentan la barra de arriba
// cuántas tarjetas caben: ancho disponible entre ancho mínimo, y alto libre entre alto de fila
export function pcFit(minW, rowH, usedH, usedW, gap){ const g=gap==null?8:gap; const W=Math.min(1640, document.documentElement.clientWidth-anchoCarril())-52-(usedW||0);
  const cols=Math.max(1, Math.floor((W+g)/(minW+g))); return cols*Math.max(2, Math.floor((altoLibre()-usedH+g)/(rowH+g))); }
// sig: si cambia el filtro o el orden, se vuelve a la primera página
// fuera de PC no hay páginas: se devuelve la lista entera
export function paginar(id, list, per, sig){
  if(!isPC()) return {id, p:0, paginas:1, desde:1, hasta:list.length, total:list.length, items:list};
  const st=PC_PAGE[id] && PC_PAGE[id].sig===sig ? PC_PAGE[id] : (PC_PAGE[id]={p:0, sig}); const paginas=Math.max(1, Math.ceil(list.length/per)); const p=Math.min(st.p, paginas-1);
  return {id, p, paginas, desde:p*per+1, hasta:Math.min(list.length,(p+1)*per), total:list.length, items:list.slice(p*per,(p+1)*per)};
}
export let _pcResizeT=null;
window.addEventListener('resize', ()=>{ clearTimeout(_pcResizeT); _pcResizeT=setTimeout(()=>{ if(!espectaculo() && (isPC() || window._pcWas)) render(); window._pcWas=isPC(); }, 180); });
window._pcWas=isPC();