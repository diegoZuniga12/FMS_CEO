import { isWS } from '../juego/datos/constantes.js'
import { rint } from '../juego/datos/generador-freestylers.js'
import { cur, state } from '../juego/nucleo/estado.js'
import { nJ } from '../juego/simulacion/ligas.js'
import {
  venCapFrom, venueAuto, venueEnsure, venueFree, venueMap, venueSel, venueZone,
} from '../juego/simulacion/sedes.js'
import { render, toast } from './nucleo/interfaz.js'

export function venPick(key, id){ const s=cur(); const L=s.leagues[key]; const j=venueSel(key); if(s.phase!=='pre' && j<L.played){ toast('Esa jornada ya se ha jugado.'); return; }
  if(!L.venues) L.venues={}; const other=Object.entries(L.venues).find(([jj,v])=>v===id && +jj!==j);
  if(other && +other[0]<nJ(key) && venueFree(L,j).length){ toast(`${venueZone(key,id).c} ya es la sede de la J${+other[0]+1}: cada zona solo una vez por temporada.`); return; }
  if(L.venues[j]===id){ delete L.venues[j]; render(); return; }
  L.venues[j]=id; const n=nJ(key); let nx=j+1; while(nx<n && L.venues[nx]) nx++; if(nx<n) state.ui['venJ_'+key]=nx; render(); }
export function venRandom(key, all){ const s=cur(); const L=s.leagues[key]; if(!L.venues) L.venues={}; const from=s.phase==='pre'?0:L.played; const n=nJ(key);
  if(all){ for(let j=from;j<n;j++) delete L.venues[j]; const c0=Math.max(from, venCapFrom(n)); const capJ=c0<=n-1 ? rint(c0, n-1) : null;
    for(let j=from;j<n;j++){ if(!isWS(key) && venueMap(key)) venueAuto(L, j, capJ); } toast('Sedes sorteadas para todas las jornadas.'); }
  else { const j=venueSel(key); delete L.venues[j]; venueEnsure(L,j); }
  render(); }