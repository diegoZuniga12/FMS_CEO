import { clamp } from '../datos/generador-freestylers.js'
import { customFS, customToF, edFind, fsTransfer, officialClashes, saveCustomFS, uniqName } from './competidores-propios.js'
import { fby, state } from './estado.js'
import { save } from './guardado.js'
import { pantalla } from './puente.js'

/* ---- crear y editar competidores, y pasar los tuyos a su versión oficial ---- */
const nuevoCid=()=>'cu'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
// d={name, country, style, photo}. false si falta el nombre
export function crearCompetidor(d){
  const name=(d.name||'').trim(); if(!name){ pantalla.toast('Ponle un nombre.'); return false; }
  const c={name:uniqName(name, {}), country:d.country, style:d.style, photo:d.photo||null, cid:nuevoCid()};
  saveCustomFS([...customFS(), c]);
  if(state.company && state.freestylers){ state.freestylers.push(customToF(c)); save(); }
  pantalla.toast(`${name} añadido a la base de competidores.`); return true; }
function nombreLibre(nuevo, viejo){ const low=nuevo.toLowerCase(); if(low===viejo.toLowerCase()) return true;
  return !state.freestylers.some(x=>x.name.toLowerCase()===low) && !customFS().some(c=>c.name.toLowerCase()===low); }
// la base de competidores creados, para partidas nuevas
function guardarEnBase(g, viejo, name, d){
  const all=customFS(); const c=all.find(x=>g&&g.cid&&x.cid===g.cid) || all.find(x=>x.name.toLowerCase()===viejo.toLowerCase());
  if(c) saveCustomFS(all.map(x=>x===c ? {...x, name, photo:d.photo||null, style:d.style} : x)); }
// d={id, name, photo, nivel, fama, hype, style}. De los reales no cambian ni el nombre ni la foto. false si el nombre no vale
export function guardarCompetidor(d){
  const f=edFind(d.id); if(!f) return false; const viejo=f.name; const name=f.custom ? (d.name||'').trim() : viejo;
  if(!name){ pantalla.toast('El nombre no puede quedar vacío.'); return false; }
  if(f.custom && !nombreLibre(name, viejo)){ pantalla.toast('Ya existe un competidor con ese nombre.'); return false; }
  const g=state.company ? fby(d.id) : null;
  if(f.custom) guardarEnBase(g, viejo, name, d);
  if(g){ Object.assign(g, {nivel:clamp(d.nivel,1,99), fama:clamp(d.fama,1,99), hype:clamp(d.hype,1,99), style:d.style}, g.custom ? {name, photo:d.photo||null} : {}); save(); }
  pantalla.toast(`${name} actualizado.`); return true; }
// un competidor creado por ti que ya es oficial: pasar=true da su historial al oficial; si no, se quedan los dos
export function fusionarCompetidor(cid, pasar){
  const c=state.freestylers.find(f=>f.cid===cid); if(!c) return; const choque=officialClashes().find(r=>r.c===c); const co=state.company;
  co.mergeSeen=[...(co.mergeSeen||[]), cid];
  if(pasar && choque){ fsTransfer(c, choque.o); state.freestylers=state.freestylers.filter(f=>f!==c); co.mergedCids=[...(co.mergedCids||[]), cid]; }
  save(); }
