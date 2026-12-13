import { fuByDay, fuOn } from '../competiciones/ascenso.js'
import { INTL, isWS, ldef, natKeys, wsRange } from '../datos/constantes.js'
import { LU_RESERVED } from '../datos/textos/twiteros.js'
import { cur, state } from '../nucleo/estado.js'
import { fmtDay } from '../nucleo/fechas.js'
import { pantalla } from '../nucleo/puente.js'
import { eventsByDay, lastNationalDay, rostersComplete } from './calendario.js'
import { nJ } from './ligas.js'

/* ---- poner y quitar fechas del calendario a mano, en pretemporada ---- */

// la liga a la que se le ponen fechas al tocar un día
export function ligaElegida(s){ const k=state.ui.calTool; return s.activeKeys.includes(k) || k===INTL.key ? k : s.activeKeys[0]; }
export function elegirLiga(key){ state.ui.calTool=key; pantalla.render(); }

export function faltaUnder(s, k){ return fuOn(s) && !isWS(k) && s.leagues[k].fuDate==null; }
function estaCompleta(s, k){ return s.leagues[k].dates.length>=nJ(k) && !faltaUnder(s, k); }

// al completar una liga se pasa sola a la siguiente que tenga fechas pendientes
function pasarALaSiguiente(s){
  const next=s.activeKeys.find(k=>!estaCompleta(s, k));
  if(next) state.ui.calTool=next; else if(s.intlEnabled && s.intl.date==null) state.ui.calTool=INTL.key;
}

export function quitarUnder(key){ delete cur().leagues[key].fuDate; pantalla.render(); }

// los motivos por los que una fecha no vale; null si se puede poner
function pegaInternacional(s, day){
  if(!s.intlEnabled) return 'Activa el Internacional primero (necesitas 4 ligas).';
  const pend=natKeys(s).filter(k=>s.leagues[k].dates.length<nJ(k));
  if(pend.length) return `Antes pon todas las jornadas nacionales (falta ${ldef(pend[0]).name}).`;
  const last=lastNationalDay(s);
  return day<=last ? `El Internacional tiene que ir después de la última jornada nacional (${fmtDay(s.year,last)}).` : null;
}
function pegaUnder(s, key, day){
  const last=Math.max(...s.leagues[key].dates);
  if(day<=last) return `La FMS Under va después de la última jornada de ${ldef(key).name} (${fmtDay(s.year,last)}).`;
  return day<LU_RESERVED ? 'Esa fecha no está disponible.' : null;
}
function pegaWorldSeries(s, key, day){
  const ds=[...s.leagues[key].dates, day]; const a=Math.min(...ds), b=Math.max(...ds);
  const clash=natKeys(s).flatMap(k=>s.leagues[k].dates).find(x=>x>a && x<b);
  return clash!=null ? `Entre la J1 y la J5 de la World Series no puede haber jornadas nacionales (hay una el ${fmtDay(s.year,clash)}).` : null;
}
function pegaNacional(s, day){
  const r=wsRange(s);
  if(r && day>r[0] && day<r[1]) return `Esas fechas son de la FMS World Series (${fmtDay(s.year,r[0])} – ${fmtDay(s.year,r[1])}): no puede haber jornadas nacionales en medio.`;
  return s.intlEnabled && s.intl.date!=null && day>=s.intl.date ? `Las jornadas nacionales tienen que ir antes del Internacional (${fmtDay(s.year,s.intl.date)}).` : null;
}
function pegaJornada(s, key, day){
  const L=s.leagues[key], {name}=ldef(key);
  if(L.dates.length>=nJ(key)) return `${name} ya tiene sus ${nJ(key)} fechas${fuOn(s)&&!isWS(key)?' y la FMS Under':''}. Quita una o elige otra liga.`;
  const pega=isWS(key) ? pegaWorldSeries(s, key, day) : pegaNacional(s, day);
  if(pega) return pega;
  if(day<LU_RESERVED) return 'Esa fecha no está disponible.';
  return L.dates.some(x=>Math.abs(x-day)===1) ? `${name} ya tiene una fecha el día de al lado: deja al menos un día libre entre dos jornadas de la misma liga.` : null;
}

function ponerFecha(s, day){
  const key=ligaElegida(s), L=s.leagues[key];
  const esUnder=!!L && L.dates.length>=nJ(key) && faltaUnder(s, key);
  const pega=key===INTL.key ? pegaInternacional(s, day) : (esUnder ? pegaUnder(s, key, day) : pegaJornada(s, key, day));
  if(pega){ pantalla.toast(pega); return; }
  if(key===INTL.key) s.intl.date=day;
  else { if(esUnder) L.fuDate=day; else L.dates.push(day); if(estaCompleta(s, key)) pasarALaSiguiente(s); }
  pantalla.render();
}

// tocar un día: si tiene una fecha se quita; si está libre se pone la de la liga elegida
export function cambiarFecha(day){
  const s=cur();
  if(!rostersComplete(s)){ pantalla.toast('Primero completa los fichajes de todas las ligas.'); return; }
  const ev=eventsByDay(s)[day];
  if(!ev){ ponerFecha(s, day); return; }
  if(ev.key===INTL.key) s.intl.date=null;
  else { const L=s.leagues[ev.key]; L.dates.splice(L.dates.indexOf(day),1); }
  pantalla.render();
}
