import { fuOn, poCanPay, poList, poNeed } from '../competiciones/ascenso.js'
import { LEAGUES, isWS, ldef, maxLeagues, natKeys, wsRange } from '../datos/constantes.js'
import { isForeign } from '../datos/estilos.js'
import { clamp } from '../datos/generador-freestylers.js'
import { contractCost } from '../economia/contratos.js'
import { spState, sponsorOffers } from '../economia/patrocinadores.js'
import { isBanned, refuseMsg } from '../eventos/unicos.js'
import { activo, cur, fby, state } from '../nucleo/estado.js'
import { mundo } from '../nucleo/ganchos.js'
import { fmtDay, money } from '../nucleo/fechas.js'
import { ensureLeague } from '../nucleo/guardado.js'
import { foreignLocked, isForeignTo, isPandemic } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { lastNationalDay } from './calendario.js'
import { lgSize, nJ } from './ligas.js'
import { djRefund, djVal, isBlocked } from '../staff/djs.js'
import { isSpeakerId, speakerKeyOf, spkList, spkRefundAll } from '../staff/hosts.js'
import { isJudgeId, jdList, jdRefund, judgeKeyOf } from '../staff/jurados.js'

/* =========================================================================
   PRETEMPORADA
========================================================================= */
export function toggleLeague(key){
  const s=cur(); if(s.phase!=='pre') return;
  const i=s.activeKeys.indexOf(key);
  if(i>=0){
    const L=s.leagues[key];
    if(L && L.competitors.length){ L.competitors.forEach(id=>{ state.company.money += L.contracts[id]||0; s.fin.salaries -= L.contracts[id]||0; }); }
    if(L){ spkRefundAll(s, L); djRefund(s, L); jdRefund(s, L); }
    s.activeKeys.splice(i,1); delete s.leagues[key];
    if(natKeys(s).length<4){ s.intlEnabled=false; s.intl.date=null; }
  } else {
    if(!isWS(key) && natKeys(s).length>=maxLeagues(state.company.stars)){ pantalla.toast(`Con ${state.company.stars}★ puedes tener ${maxLeagues(state.company.stars)} liga(s) activa(s).`); return; }
    if(isWS(key) && (state.company.stars||0)<5){ pantalla.toast('La FMS World Series se desbloquea con 5 estrellas.'); return; }
    if(isWS(key)){ const c=spState(); if(c.wsPool.length<3) sponsorOffers(state.company.stars||5, 4-c.wsPool.length, false, true); }
    s.activeKeys.push(key); s.activeKeys.sort((a,b)=> (isWS(a)?99:LEAGUES.findIndex(l=>l.key===a))-(isWS(b)?99:LEAGUES.findIndex(l=>l.key===b)));
    ensureLeague(s,key); preselectRoster(s,key);
  }
  mundo.alCambiarLigas(); pantalla.render();
}
export function toggleIntl(){
  const s=cur(); if(s.phase!=='pre') return;
  if(natKeys(s).length<4){ pantalla.toast('El Internacional se desbloquea con 4 ligas activas.'); return; }
  s.intlEnabled=!s.intlEnabled; if(!s.intlEnabled) s.intl.date=null; mundo.alCambiarLigas(); pantalla.render();
}
export function signedLeagueOf(s, id){ return natKeys(s).find(k=> s.leagues[k] && s.leagues[k].competitors.includes(id)) || null; }
// otra organización lo tiene en exclusiva esta temporada
export function exclusivoDe(f, s){ return !!(f && f.exclusivo && !f.exclusivo.cedido && f.exclusivo.hasta>=s.year); }
export function toggleSign(key, id, silent){
  const s=cur(); if(s.phase!=='pre') return;
  const L=s.leagues[key]; const f=fby(id);
  const i=L.competitors.indexOf(id);
  if(i>=0){
    if(id===L.ascUp && !silent){ pantalla.toast(`${f.name} ha ascendido: está fijo en el line up y no se puede quitar.`); return; }
    poList(L).forEach(P=>{ if(P.a===id) P.a=null; });
    L.competitors.splice(i,1); state.company.money += L.contracts[id]||0; s.fin.salaries -= L.contracts[id]||0; delete L.contracts[id];
    if(L.verseBon && L.verseBon[id]){ const [h,fa]=L.verseBon[id]; f.hype=Math.round(clamp((f.hype||0)-h,1,99)*10)/10; f.fama=Math.round(clamp(f.fama-fa,1,99)); delete L.verseBon[id]; }
    if(silent) return;
  } else {
    if(L.competitors.length>=lgSize(key)){ pantalla.toast(`La plantilla ya tiene ${lgSize(key)} freestylers.`); return; }
    if(natKeys(s).some(k=>poList(s.leagues[k]).some(P=>P.b===id && !P.done))){ pantalla.toast(`${f.name} va al Vida o muerte: entrará en la liga solo si gana el play off.`); return; }
    if(foreignLocked() && isForeignTo(key,f)){ if(!silent) pantalla.toast(isPandemic()?'En Pandemia no se puede viajar: solo puedes fichar a competidores del país de la liga.':'Los fichajes de otros países se desbloquean con la primera estrella de la empresa.'); return; }
    if(isBlocked(L,id)){ pantalla.toast(`${f.name} descendió de esta liga la temporada pasada: no puede volver hasta ${s.year+1}. Puedes ficharlo en otra liga.`); return; }
    if(isSpeakerId(s,id)){ pantalla.toast(`${f.name} es host de ${ldef(speakerKeyOf(s,f.name)).name}: no puede estar en un line up.`); return; }
    if(isJudgeId(s,id)){ pantalla.toast(`${f.name} es jurado de ${ldef(judgeKeyOf(s,f.name)).name}: no puede competir.`); return; }
    if(exclusivoDe(f,s)){ pantalla.toast(`${f.name} tiene contrato en exclusiva con otra organización hasta ${f.exclusivo.hasta}.`); return; }
    if(isBanned(f)){ pantalla.toast(refuseMsg(f,'estar en ninguna FMS esta temporada')); return; }
    const other=isWS(key)?null:signedLeagueOf(s,id); if(other){ pantalla.toast(`${f.name} ya está fichado en ${ldef(other).name}.`); return; }
    const sal=contractCost(f,key);
    if(state.company.money < sal){ pantalla.toast(`No te llega: ${f.name} pide ${money(sal)}${isForeign(f,key)?' (incluye viajes)':''}.`); return; }
    L.competitors.push(id); L.contracts[id]=sal; state.company.money -= sal; s.fin.salaries += sal;
    if(L.blocked.includes(id)){ const a=djVal(key,'verse'); if(a){ const h0=f.hype||0, f0=f.fama; f.hype=Math.round(clamp(h0+20*a,1,99)*10)/10; f.fama=Math.round(clamp(f0+6*a,1,99));
      if(!L.verseBon) L.verseBon={}; L.verseBon[id]=[f.hype-h0, f.fama-f0]; pantalla.toast(`🎧 ${f.name} vuelve a ${ldef(key).short} tras descender: la polémica le da +${Math.round(f.hype-h0)} de hype y +${f.fama-f0} de fama.`); } }
  }
  pantalla.render();
}
export function preselectRoster(s, key){
  const L=s.leagues[key]; if(!L || L.competitors.length) return 0; let n=0;
  (L.prevRoster||[]).filter(id=> activo(id) && !exclusivoDe(fby(id), s) && !isBanned(fby(id)) && !L.blocked.includes(id) && !isSpeakerId(s,id) && !isJudgeId(s,id) && !(foreignLocked() && isForeignTo(key,fby(id))) && (isWS(key) || !signedLeagueOf(s,id))).forEach(id=>{
    if(L.competitors.length>=lgSize(key)) return; const sal=contractCost(fby(id),key); if(state.company.money<sal) return;
    L.competitors.push(id); L.contracts[id]=sal; state.company.money-=sal; s.fin.salaries+=sal; n++; });
  return n;
}
export function keepRoster(key){
  const s=cur(); const L=s.leagues[key];
  const ids=L.prevRoster.filter(id=> activo(id) && !exclusivoDe(fby(id), s) && !isBanned(fby(id)) && !L.blocked.includes(id) && !isSpeakerId(s,id) && !isJudgeId(s,id) && !L.competitors.includes(id) && !(foreignLocked() && isForeignTo(key,fby(id))) && (isWS(key) || !signedLeagueOf(s,id)));
  let added=0, skipped=0;
  ids.forEach(id=>{
    if(L.competitors.length>=lgSize(key)) return;
    const sal=contractCost(fby(id),key);
    if(state.company.money<sal){ skipped++; return; }
    L.competitors.push(id); L.contracts[id]=sal; state.company.money-=sal; s.fin.salaries+=sal; added++;
  });
  pantalla.toast(`Renovados ${added}${skipped? ` · ${skipped} no caben en el presupuesto`:''}.`);
  pantalla.render();
}
export function releaseAll(key){
  const s=cur(); const L=s.leagues[key];
  L.competitors.filter(id=>id!==L.ascUp).forEach(id=>{ state.company.money += L.contracts[id]||0; s.fin.salaries -= L.contracts[id]||0; delete L.contracts[id]; });
  L.competitors=L.competitors.filter(id=>id===L.ascUp); poList(L).forEach(P=>P.a=null); pantalla.render();
}
export function preseasonIssues(s){
  const issues=[];
  if(!natKeys(s).length) issues.push('Activa al menos una liga.');
  s.activeKeys.forEach(k=>{
    const L=s.leagues[k]; const d=ldef(k);
    if(L.competitors.length<lgSize(k,s)) issues.push(`${d.name}: faltan ${lgSize(k,s)-L.competitors.length} fichajes.`);
    else if(L.competitors.length>lgSize(k,s)) issues.push(`${d.name}: sobran ${L.competitors.length-lgSize(k,s)} fichajes (este formato es de ${lgSize(k,s)}).`);
    if(L.dates.length<nJ(k)) issues.push(`${d.name}: faltan ${nJ(k)-L.dates.length} fechas en el calendario.`);
    if(!spkList(L).length) issues.push(`${d.name}: falta elegir el host (speaker).`);
    if(!L.dj) issues.push(`${d.name}: falta elegir el DJ.`);
    if(jdList(s,k).length<5) issues.push(`${d.name}: faltan ${5-jdList(s,k).length} jurados.`);
  });
  natKeys(s).forEach(k=>{ const L=s.leagues[k]; const d=ldef(k);
    if(L.ascTie && !L.ascUp) issues.push(`${d.name}: empate en el ranking de ascenso, elige quién sube.`);
    if(poList(L).some(P=>P.b && !P.a)) issues.push(`${d.name}: elige quién de tu line up juega el Vida o muerte.`);
    else if(poList(L).some(P=>P.a && P.b && !P.done) && !poCanPay(s,L)) issues.push(`${d.name}: no tienes dinero suficiente para el Vida o muerte (necesitas ${money(poNeed(s,L))} más en caja).`);
    if(fuOn(s)){ if(L.fuDate==null) issues.push(`${d.name}: falta la fecha de la FMS Under en el calendario.`); else if(L.dates.length && L.fuDate<=Math.max(...L.dates)) issues.push(`${d.name}: la FMS Under tiene que ir después de la última jornada.`); } });
  { const r=wsRange(s); if(r){ const c=natKeys(s).flatMap(k=>s.leagues[k].dates).find(x=>x>r[0]&&x<r[1]); if(c!=null) issues.push(`World Series: no puede haber jornadas nacionales entre su J1 y su J5 (${fmtDay(s.year,c)}).`); } }
  if(s.intlEnabled){
    if(!s.intl.sede) issues.push('Internacional: elige su sede.');
    if(s.intl.date==null) issues.push('Internacional: pon su fecha en el calendario.');
    else {
      const lastNat=lastNationalDay(s);
      if(s.intl.date<=lastNat) issues.push(`Internacional: debe ir después de la última jornada nacional (${fmtDay(s.year,lastNat)}).`);
    }
  }
  return issues;
}
export function setFormat(v){ const s=cur(); if(s.phase!=='pre') return;
  if((v==='ws'||v==='f11') && isPandemic()){ pantalla.toast(`El formato de ${v==='ws'?5:11} Jornadas no está disponible en el modo Pandemia.`); return; }
  if(v==='ws' && (state.company.stars||0)<4){ pantalla.toast('El formato de 5 Jornadas se desbloquea con 4 estrellas.'); return; }
  if(v==='f11' && (state.company.stars||0)<2){ pantalla.toast('El formato de 11 Jornadas se desbloquea con 2 estrellas.'); return; }
  const was=s.format, now=v; s.format=v;
  natKeys(s).forEach(k=>{ const L=s.leagues[k]; if(L.venues) Object.keys(L.venues).forEach(j=>{ if(+j>=nJ(k)) delete L.venues[j]; }); if(L.competitors.length>lgSize(k,s)) pantalla.toast(`${ldef(k).name}: este formato es de ${lgSize(k,s)} competidores, quita ${L.competitors.length-lgSize(k,s)}.`); });
  if(was!==now){ let cut=false; natKeys(s).forEach(k=>{ const L=s.leagues[k]; if(L.dates.length>nJ(k)){ L.dates=L.dates.slice().sort((a,b)=>a-b).slice(0,nJ(k)); cut=true; } }); if(cut) pantalla.toast(`Con este formato hay ${natKeys(s).length?nJ(natKeys(s)[0]):9} jornadas: se han quitado las fechas que sobraban.`); }
  pantalla.render(); }
