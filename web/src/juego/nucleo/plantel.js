import { defaultStyle } from '../datos/estilos.js'
import { PRESET_LEGENDS, REAL_PRESET, randHype } from '../datos/generador-freestylers.js'
import { STREAMERS } from '../datos/streamers.js'
import { dbEdits } from './base-de-datos.js'
import { uid } from './estado.js'

export function presetPhoto(name){ return name==='Force' ? STREAMERS.force.photo : null; }
export function generatePool(){
  const out=[]; const E=dbEdits();
  Object.entries(REAL_PRESET).forEach(([country,list])=> list.forEach(([name,nivel,fama])=> out.push({id:uid('f'), name, country, nivel, fama, hype:randHype(fama), photo:presetPhoto(name), legend: PRESET_LEGENDS.includes(name), style:defaultStyle(name)})));
  out.forEach(f=>{ const e=E[f.name]; if(!e) return; if(e.nivel!=null) f.nivel=e.nivel; if(e.fama!=null){ f.fama=e.fama; f.hype=randHype(f.fama); } if(e.style) f.style=e.style; });   // cambios hechos en la base de competidores
  return out;
}
