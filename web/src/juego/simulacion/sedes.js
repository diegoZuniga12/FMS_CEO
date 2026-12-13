import { isWS } from '../datos/constantes.js'
import { pick } from '../datos/generador-freestylers.js'
import { FMS_MAPS } from '../datos/mapas.js'
import { cur, state } from '../nucleo/estado.js'
import { nJ } from './ligas.js'

/* =========================================================================
   SEDES DE LAS JORNADAS: mapa interactivo de cada país (Natural Earth, dominio público)
   L.venues[j] = id de la zona · cada zona solo una vez por temporada
========================================================================= */
export function venueMap(key){ return (typeof FMS_MAPS!=='undefined' && FMS_MAPS[key]) || null; }
export function venueZone(key, id){ const M=venueMap(key); return M ? M.r.find(z=>z.id===id) : null; }
export function venueName(L, j){ if(!L || !L.venues) return ''; const z=venueZone(L.key, L.venues[j]); return z ? z.c : ''; }
export function venueFree(L, exceptJ){ const M=venueMap(L.key); if(!M) return []; const n=nJ(L.key); const used=new Set(Object.entries(L.venues||{}).filter(([jj])=>+jj!==exceptJ && +jj<n).map(([,v])=>v)); return M.r.filter(z=>!used.has(z.id)); }
// ciudades más importantes de cada país (la primera es la capital, que se reserva para las últimas jornadas)
export var VEN_TOP={
  fms_espana:['Madrid','Barcelona','Valencia','Sevilla','Bilbao','Málaga','Zaragoza','Alicante','Murcia','Palma','Las Palmas de Gran Canaria','Valladolid','Granada','A Coruña','Córdoba'],
  fms_argentina:['Buenos Aires','Córdoba','Rosario','Mendoza','La Plata','San Miguel de Tucumán','Salta','Uruguay','Neuquén','Paraná'],
  fms_mexico:['Ciudad de México','Guadalajara','Monterrey','Puebla','Tijuana','León','Querétaro','Mérida','Ecatepec','Cancún','Aguascalientes','San Luis Potosí','Hermosillo','Chihuahua'],
  fms_chile:['Santiago','Valparaíso','Concepción','La Serena','Antofagasta','Temuco','Rancagua','Talca','Iquique','Puerto Montt'],
  fms_peru:['Lima','Arequipa','Trujillo','Chiclayo','Cusco','Piura','Callao','Iquitos','Huancayo','Tacna'],
  fms_colombia:['Bogotá','Medellín','Cali','Barranquilla','Cartagena','Bucaramanga','Cúcuta','Pereira','Santa Marta','Manizales','Ibagué'],
  fms_caribe:['Caracas','Santo Domingo','San Juan','La Habana','Ciudad de Panamá','San José','Ciudad de Guatemala','San Salvador','Tegucigalpa','Managua'] };
export function venCapFrom(n){ return n - (n<=5 ? 2 : 3); }   // 9 jornadas: J7-J9 · 11: J9-J11 · 5: J4-J5
// elige la sede de una jornada priorizando las ciudades importantes; la capital, en una de las últimas jornadas
export function venueAuto(L, j, capJ){ const M=venueMap(L.key); if(!M) return; let free=venueFree(L, j); if(!free.length) free=M.r.slice();   // más jornadas que zonas (Caribe con 11 jornadas): se repite alguna
  const top=(VEN_TOP[L.key]||[]).map(c=>M.r.find(z=>z.c===c)).filter(Boolean); const cap=top[0]; const n=nJ(L.key);
  const capUsed=cap && Object.entries(L.venues||{}).some(([jj,v])=>+jj!==j && +jj<n && v===cap.id);
  if(cap && !capUsed && free.includes(cap) && j>=venCapFrom(n) && (capJ==null || capJ===j)){ L.venues[j]=cap.id; return; }
  const imp=top.slice(1).filter(z=>free.includes(z));
  if(imp.length){ L.venues[j]=pick(imp.slice(0,4)).id; return; }
  const rest=free.filter(z=>z!==cap); L.venues[j]=pick(rest.length?rest:free).id; }
export function venueEnsure(L, j){ if(isWS(L.key) || !venueMap(L.key)) return; if(!L.venues) L.venues={}; if(L.venues[j]) return; venueAuto(L, j); }
export function venueSel(key){ const s=cur(); const L=s.leagues[key]; const n=nJ(key); let j=state.ui['venJ_'+key]; if(j==null || j<(s.phase==='pre'?0:L.played) || j>=n){ j=s.phase==='pre'?0:Math.min(n-1,L.played); } return j; }
