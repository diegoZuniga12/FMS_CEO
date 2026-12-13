import { ldef } from '../datos/constantes.js'
import { salaryOf } from '../datos/estilos.js'
import { clamp } from '../datos/generador-freestylers.js'
import { contractCost } from '../economia/contratos.js'
import { sponsorOffers } from '../economia/patrocinadores.js'
import { cur, fby, state, uid } from './estado.js'
import { money } from './fechas.js'
import { pantalla } from './puente.js'
import { lgSize } from '../simulacion/ligas.js'
import { signedLeagueOf, toggleSign } from '../simulacion/pretemporada.js'

export function devAutoSign(){
  const s=cur(); if(s.phase!=='pre') return;
  s.activeKeys.forEach(k=>{
    const L=s.leagues[k]; const def=ldef(k);
    const pool=state.freestylers.filter(f=>!signedLeagueOf(s,f.id) && !L.blocked.includes(f.id)).sort((a,b)=>(def.countries.includes(b.country)-def.countries.includes(a.country)) || b.nivel-a.nivel);
    for(const f of pool){ if(L.competitors.length>=lgSize(k,s)) break; if(state.company.money<contractCost(f,k)) continue; toggleSign(k,f.id); }
  });
  pantalla.render();
}
// lo que no sea un número se deja como estaba
export function devApply({dinero, reputacion, estrellas}){
  const c=state.company; const m=parseFloat(dinero), r=parseFloat(reputacion); const antes=c.stars;
  if(!isNaN(m)) c.money=m;
  c.stars=estrellas;
  if(!isNaN(r)) c.reputation=Math.max(0,r);
  if(c.stars>antes) sponsorOffers(c.stars, 3+c.stars);
  pantalla.closeModal(); pantalla.toast(`DEV: ${money(c.money)} · ${c.stars}★ · ${Math.round(c.reputation)} rep.`); pantalla.render();
}
// con lo escrito en la ficha; false si nivel o fama no son números
export function devSaveStats(id, d){
  const nivel=parseInt(d.nivel,10), fama=parseInt(d.fama,10), hype=parseInt(d.hype,10);
  if(isNaN(nivel)||isNaN(fama)){ pantalla.toast('Pon números entre 1 y 99.'); return false; }
  const f=fby(id); if(!isNaN(hype)) f.hype=clamp(hype,1,99);
  f.nivel=clamp(nivel,1,99); f.fama=clamp(fama,1,99); f.legend=d.leyenda; f.style=d.estilo;
  pantalla.toast(`${f.name}: nivel ${f.nivel}, fama ${f.fama}, hype ${Math.round(f.hype)}. Su salario pasa a ${money(salaryOf(f))} (los contratos ya firmados no cambian).`);
  pantalla.render(); return true;
}
// devuelve su id, o null si falta algo
export function devCrearFreestyler(d){
  const name=(d.nombre||'').trim(), country=(d.pais||'').trim(), nivel=parseInt(d.nivel,10), fama=parseInt(d.fama,10);
  const falla = !name ? 'Ponle un nombre.' : !country ? 'Elige o escribe un país.' : (isNaN(nivel)||isNaN(fama)) ? 'Nivel y fama tienen que ser números entre 1 y 99.'
    : state.freestylers.some(f=>f.name.toLowerCase()===name.toLowerCase()) ? 'Ya existe un freestyler con ese nombre.' : null;
  if(falla){ pantalla.toast(falla); return null; }
  const f={id:uid('f'), name, country, nivel:clamp(nivel,1,99), fama:clamp(fama,1,99), hype:clamp(parseInt(d.hype,10)||50,1,99), legend:d.leyenda};
  state.freestylers.push(f);
  pantalla.toast(`${f.name} añadido (${f.country}, pide ${money(salaryOf(f))}).`);
  pantalla.render(); return f.id;
}
