import { LZ } from './estado.js'

/**
 * Guardado del mundo (carreras, competencias, rivalidades, archivo…). Con muchas temporadas pesa un par de megas,
 * y comprimirlo de golpe congelaría la pantalla casi un segundo. Por eso va en secciones: solo se vuelve a comprimir
 * la que ha cambiado y, mientras se juega, una por una entre fotogramas. Al cerrar se escribe todo de una vez.
 */
const ESPERA = 8000;          // como mucho se escribe cada 8 s mientras se juega
const GRUPOS = 6;             // en cuántas secciones se reparten las carreras en activo
const _hechas = {};           // slot -> { seccion: [texto, comprimido] }
let _turno = null, _pendiente = null, _ultima = 0;

export const mundoKey = n => `fms_ceo_slot_${n}_mundo`;
const corto = (k, v) => typeof v==='number' && !Number.isInteger(v) ? Math.round(v*100)/100 : v;
const texto = x => JSON.stringify(x, corto);

function secciones(mundo, retirados){
  const { carreras, duelos, archivo, comps, ...resto } = mundo;
  const fuera = {}, grupos = Array.from({length:GRUPOS}, () => ({}));
  Object.keys(carreras).forEach((id, i) => { const k=carreras[id]; (k.retiro ? fuera : grupos[i%GRUPOS])[id]=k; });
  const s = { resto:texto(resto), duelos:texto(duelos), archivo:texto(archivo), comps:texto(comps), fuera:texto(fuera), gente:texto(retirados||[]) };
  grupos.forEach((g, i) => { s['c'+i]=texto(g); });
  return s;
}
function comprimir(n, nombre, t){
  const hechas = _hechas[n]||(_hechas[n]={});
  if(!hechas[nombre] || hechas[nombre][0]!==t) hechas[nombre]=[t, LZ.compressToUTF16(t)];
  return hechas[nombre][1];
}
export const mundoPendiente = () => !!(_turno||_pendiente);
function parar(){ if(_turno){ clearTimeout(_turno); _turno=null; } }

/** Escribe el mundo entero ahora mismo. */
export function escribirMundo(n, mundo, retirados){
  parar(); _pendiente=null;
  if(!mundo){ localStorage.removeItem(mundoKey(n)); return; }
  const s = secciones(mundo, retirados), z = {};
  Object.keys(s).forEach(k => { z[k]=comprimir(n, k, s[k]); });
  localStorage.setItem(mundoKey(n), JSON.stringify(z)); _ultima=Date.now();
}
/** Igual, pero sin parar el juego: una sección por turno. `alFallar` avisa si no cabe. */
export function escribirMundoPoco(n, mundo, retirados, alFallar){
  if(!mundo){ escribirMundo(n, null); return; }
  _pendiente={n, mundo, retirados, alFallar};
  if(!_turno) _turno=setTimeout(empezar, Math.max(0, ESPERA-(Date.now()-_ultima)));
}
function empezar(){
  const p=_pendiente; _turno=null; _pendiente=null; if(!p) return;
  const s=secciones(p.mundo, p.retirados), z={}, faltan=Object.keys(s);
  const paso=()=>{ const k=faltan.shift();
    if(k){ z[k]=comprimir(p.n, k, s[k]); _turno=setTimeout(paso, 16); return; }
    _turno=null; _ultima=Date.now();
    try{ localStorage.setItem(mundoKey(p.n), JSON.stringify(z)); }catch(e){ p.alFallar(e); }
    const q=_pendiente; if(q) escribirMundoPoco(q.n, q.mundo, q.retirados, q.alFallar); };
  paso();
}
/** Devuelve `{mundo, retirados}`, o null si esa partida todavía no tiene. */
export function leerMundo(n){
  const raw=localStorage.getItem(mundoKey(n)); if(!raw) return null;
  const z=JSON.parse(raw), de=k => { const t=LZ.decompressFromUTF16(z[k]); if(t==null) throw new Error('mundo corrupto'); return JSON.parse(t); };
  const carreras=de('fuera'); for(let i=0;i<GRUPOS;i++) Object.assign(carreras, de('c'+i));
  return { mundo:{...de('resto'), carreras, duelos:de('duelos'), archivo:de('archivo'), comps:de('comps')}, retirados:de('gente') };
}
export function borrarMundo(n){ parar(); _pendiente=null; delete _hechas[n]; localStorage.removeItem(mundoKey(n)); }
