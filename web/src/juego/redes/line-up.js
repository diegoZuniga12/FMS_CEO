import { INTL } from '../datos/constantes.js'
import { state } from '../nucleo/estado.js'

/* Cuentas de X: TWITTEROS (reales, con color de país), TW_NEWS (McNoticias / Info Freestyle) y tuiteros genéricos de relleno */
export function luStreak(s, k, id){   // temporadas seguidas anteriores en esta misma liga
  let n=0; for(let i=state.seasons.length-2;i>=0;i--){ const o=state.seasons[i];
    if(k===INTL.key){ if(o.intl && (o.intl.qualifiers||[]).includes(id)) n++; else break; continue; }
    const L=o.leagues&&o.leagues[k];
    if(L && (o.activeKeys||[]).includes(k) && (L.competitors||[]).includes(id)) n++; else break; } return n;
}
export function luEverIn(s, id){ return state.seasons.slice(0,-1).some(o=>Object.keys(o.leagues||{}).some(k=>(o.activeKeys||[]).includes(k) && (o.leagues[k].competitors||[]).includes(id))); }
