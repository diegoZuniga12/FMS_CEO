import { ascBoost, ascNextFor, ascSal, poList } from '../competiciones/ascenso.js'
import { RB_INT, rbEventsList, rbOn } from '../competiciones/red-bull.js'
import { wsFeasible } from '../competiciones/world-series.js'
import { INTL, isWS, ldef, natKeys } from '../datos/constantes.js'
import { isForeign, styleOf } from '../datos/estilos.js'
import { clamp, pick, rint } from '../datos/generador-freestylers.js'
import { contractCost } from '../economia/contratos.js'
import { leagueHasFx } from '../economia/patrocinadores.js'
import { exhibCost, exhibEligible } from './exhibiciones.js'
import { gallineroCheck, uqGallinero } from './gallinero.js'
import {
  TECH_EV, exNoPair, exNoPairMsg, intlGovOpts, intlGovSeasonStart, jinchoCanPay, jinchoCheck,
  jinchoSeasonStart, joaquiSeasonStart, ortizCheck, ortizExtra, poRefuseRoll, spForfeitCheck,
  tensionAfter, tensionSeasonStart, uqIntlGov, uqJincho, uqJoaqui, uqOrtiz, uqSpFine,
  uqTension, waAfterFine, waInit,
} from './whatsapp.js'
import { cur, fby, fname, state, uid } from '../nucleo/estado.js'
import { daysInYear, fmtDay, money, moneyK } from '../nucleo/fechas.js'
import { unlockAch } from '../nucleo/logros.js'
import { foreignLocked, isForeignTo, isPandemic, isSandbox } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { uqSnubs } from '../redes/comentarios.js'
import { luStreak } from '../redes/line-up.js'
import {
  RIVAL_VARS, VIEW_RATE, battleViews, dScore, rivalFill, roundsOf, simulateFMSBattle,
} from '../simulacion/batallas-fms.js'
import { seasonEvents } from '../simulacion/calendario.js'
import { playedPairsOf, solveRounds } from '../simulacion/enfrentamientos.js'
import { isWSF, nJ, natWSF, shuffle } from '../simulacion/ligas.js'
import { signedLeagueOf } from '../simulacion/pretemporada.js'
import { addLog } from '../simulacion/simulacion.js'
import { TRF_FX, trfRes } from '../simulacion/traspasos.js'
import { djVal, lvFn } from '../staff/djs.js'
import { isSpeakerId, spkList, spkVal } from '../staff/hosts.js'
import { isJudgeId } from '../staff/jurados.js'

/* =========================================================================
   EVENTOS ÚNICOS (no se explican en el juego: se descubren jugando)
========================================================================= */
export let UQ_PERF = {};
export let WS_SHORT = false;
export const UQ_REGGAE = {'Sara Socas':0.25, 'Lokillo':0.25, 'Visionario':0.25, 'Mecha':0.05};   // minutazo a puro reggae
export const UQ_REFUSE = {   // al simular el primer día: no quieren estar en la FMS
  'Walls':{p:0.9}, 'Dani Ribba':{p:0.7, kind:'melody'}, 'Bnet':{p:0.5}, 'Acru':{p:0.6}, 'Wos':{p:0.7}, 'Trueno':{p:0.4}, 'Duki':{p:0.9},
  'Papo':{p:1, papo:true}, 'El Jincho':{p:0.70}, 'Ysy A':{p:0.85}, 'Ibai':{p:0.99, kind:'streams'}, 'Guanyar':{p:0.85, kind:'streams'},
  'Compare Flow':{p:0.75, kind:'exh', exDisc:0.25}, 'Paulo Londra':{p:0.9},
  'Jaze':{p:0.55, kind:'concert', exDisc:0.15}, 'Akapellah':{p:0.8},
  'TiagoPZK':{p:0.6, kind:'concert', exDisc:0.25}, 'Lit Killah':{p:0.7, kind:'concert', exDisc:0.15}, 'Jaloner':{p:0.95, kind:'retired', exDisc:0.10},
};
export const UQ_PREP = {'Hander':0.05,'Force':0.10,'Ritmodelia':0.10,'Lgido':0.10,'El Menor':0.03,'Mowlihawk':0.10,'Sweet Pain':0.03,'Zaina':0.08,'Papo':0.05,'Cacha':0.10,'Gazir':0.06,'Titus':0.10};
export const TIKTOK_WHY='está haciendo un live de TikTok y se le ha olvidado que había jornada';
export const UQ_UNAV = {   // no pueden venir a la jornada (lead: días de antelación con los que avisan; por defecto 5)
  'Papo':{p:0.10, why:'tiene una partida de póker con Neymar'}, 'Dtoke':{p:0.05, why:'tiene que hostear la jornada de Liga Bazooka'},
  'Triple R':{p:0.10, lead:1, why:'ha perdido el tren Alsa que le llevaba a la jornada por quedarse dormido y ya no le da tiempo a llegar'},
  'Khan':{p:0.10, lead:1, why:'trasnochó jugando al GTA Roleplay, se ha quedado dormido y no le da tiempo a llegar a la jornada'},
  'Diego MC':{p:0.10, why:'ese día tiene un examen de la carrera de Ingeniería'},
  'Azeta':{p:0.05, why:'tiene una cita para vender un coche ese día'},
  'Blon':{p:0.10, opts:['tiene una entrevista en El Hormiguero','tiene una entrevista en La Resistencia']},   // máx. 2 por temporada: una de cada
  'Cacha':{p:0.10, lead:1, why:TIKTOK_WHY}, 'Zaina':{p:0.10, lead:1, why:TIKTOK_WHY}, 'Vijay Kesh':{p:0.10, lead:1, why:TIKTOK_WHY}, 'Lancer Lirical':{p:0.10, lead:1, why:TIKTOK_WHY},
  'Invert':{p:0.05, lead:9, notFirst:true, why:'hizo un backflip en la pasada jornada, le salió mal y te presenta la baja laboral para esta'},
  'Frescolate':{p:0.05, lead:9, notFirst:true, why:'hizo un backflip en la pasada jornada, le salió mal y te presenta la baja laboral para esta'},
  'Ricto':{p:0.20, first:false, why:'no le han dado el día libre en el trabajo'}, 'Arkano':{p:0.25, first:true, why:'coincide con su participación en Supervivientes'},
  'Mowlihawk':{p:0.15, notLast:true, why:'tiene que grabar un Batmowli'},
  'Errecé':{p:0.10, first:false, noPandemic:true, why:'se ha ido a Bali a reflexionar sobre la vida'},   // en Pandemia no se puede viajar
  'Éxodo Lirical':{p:0.20, first:false, why:'no puede viajar: la visa no le permite entrar al país'},
};
export function uqPush(s, ev){ if(!s.uq) s.uq=[]; ev.id=uid('u'); ev.done=false; s.uq.push(ev); return ev; }
export function uqSeasonStart(s){ try{ uqSnubs(s); }catch(e){ console.error(e); }
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; L.competitors.slice().forEach(id=>{ const f=fby(id); const r=f&&UQ_REFUSE[f.name]; if(!r) return;
    const p = Math.max(0, ((isWS(k) && f.name!=='Walls') ? r.p*0.5 : r.p) - spkVal(k,'refuse'));
    if(state.company.infinite && !r.papo) return;
    if(Math.random()<p) uqPush(s, {day:s.day, type:r.papo?'papo':'refuse', key:k, fid:id, kind:r.kind||'no'}); }); });
  try{ uqTiredAbroad(s); }catch(e){ console.error(e); }
  try{ tensionSeasonStart(s); }catch(e){ console.error(e); }
  try{ poRefuseRoll(s); }catch(e){ console.error(e); }
  try{ joaquiSeasonStart(s); }catch(e){ console.error(e); }
  try{ jinchoSeasonStart(s); }catch(e){ console.error(e); }
  try{ intlGovSeasonStart(s); }catch(e){ console.error(e); }
}
// rechazos genéricos (no aplican a los que tienen rechazo propio, ni en sandbox ni en modo infinito):
// - cansado: tras 2 temporadas seguidas en la misma nacional, 10%; desde la 4ª seguida, 20% (máximo)
// - extranjero: al mandarlo a una nacional de otro país (su primera temporada allí), 10%
export var TIRED_P=[0.10, 0.20], ABROAD_P=0.10;
export function uqTiredAbroad(s){ if(isSandbox() || state.company.infinite) return;
  natKeys(s).forEach(k=>{ if(isWS(k)) return; const L=s.leagues[k];
    L.competitors.slice().forEach(id=>{ const f=fby(id); if(!f || UQ_REFUSE[f.name] || id===L.ascUp || poList(L).some(P=>P.a===id)) return;
      if((s.uq||[]).some(x=>x.fid===id && (x.type==='refuse'||x.type==='papo'))) return;
      const st=luStreak(s, k, id);
      if(isForeign(f,k) && st===0){ if(Math.random()<ABROAD_P) uqPush(s, {day:s.day, type:'refuse', key:k, fid:id, kind:'abroad'}); return; }
      const p = st>=3 ? TIRED_P[1] : (st>=2 ? TIRED_P[0] : 0);
      if(p && Math.random()<p) uqPush(s, {day:s.day, type:'refuse', key:k, fid:id, kind:'tired', st:st+1}); }); }); }
// tras bajarse de la FMS ofreciendo exhibición rebajada: la PRIMERA invitación (exhibición o extraplayer) la acepta seguro y con descuento; después, se pierde
export function exOfferActive(f, y){ y=y||(cur()&&cur().year); return !!(f && f.exOffer===y && f.exUsed!==y); }
export function exOfferUse(list){ const y=cur().year; const used=[]; list.forEach(f=>{ if(f && exOfferActive(f,y)){ f.exUsed=y; used.push(f.id); } }); return used; }
export function exOfferRestore(ids){ (ids||[]).forEach(id=>{ const f=fby(id); if(f) delete f.exUsed; }); }
export function isBanned(f){ const s=cur(); return !!(f && s && f.ban===s.year); }   // multado o ignorado tras una pelea: esta temporada no quiere saber nada de la FMS
export function isAngry(f){ const s=cur(); return !!(f && s && (f.angry===s.year || f.ban===s.year)); }   // no le renovaste tras una buena temporada: esta temporada no quiere saber nada
export function refuseMsg(f, what){ if(isBanned(f)) return `${f.name} sigue enfadado contigo ${f.banWhy||''}: no quiere ${what}.`; return isAngry(f) ? `${f.name} está enfadado contigo por no renovarle: no quiere ${what}.` : `${f.name} no está interesado en ${what}.`; }
export function uqExhibRefuses(s, f){ if(isAngry(f)) return true; const r=f&&UQ_REFUSE[f.name]; if(!r || r.papo || state.company.infinite) return false; if(signedLeagueOf(s,f.id)) return false; if(exOfferActive(f,s.year)) return false;   // si ya compite en una FMS, la exhibición la hace
  if(!f.exNo || f.exNo.y!==s.year) f.exNo={y:s.year, no:Math.random()<r.p}; return f.exNo.no; }
// extraplayer: los que pueden rechazar la FMS (Bnet, Walls, Jaloner, TiagoPZK…) tiran su % una vez por temporada
export function epRefuses(s, f){ if(isAngry(f)) return true; const r=f&&UQ_REFUSE[f.name]; if(!r || r.papo || state.company.infinite) return false; if(signedLeagueOf(s,f.id)) return false;
  if(exOfferActive(f,s.year)) return false;   // primera invitación tras bajarse de la FMS: acepta seguro
  if(!f.epNo || f.epNo.y!==s.year) f.epNo={y:s.year, no:Math.random()<r.p}; return f.epNo.no; }
export function uqRemove(s, L, id){
  const i=L.competitors.indexOf(id); if(i<0) return;
  state.company.money += L.contracts[id]||0; s.fin.salaries -= L.contracts[id]||0; delete L.contracts[id];
  if(!L.pendingRep) L.pendingRep=[]; L.pendingRep.push(id); if(!s.refused) s.refused=[]; s.refused.push(id);
  // si el que se va tenía que jugar el Vida o muerte, el aspirante entra directamente en su lugar
  const P=poList(L).find(P=>P.a===id && P.b && !P.done);
  if(P){ L.pendingRep=L.pendingRep.filter(x=>x!==id); P.done=true; P.winner=P.b; P.walkover=true; uqReplace(s, L.key, id, P.b, P.auto); ascBoost(s, P.b, L.key, 'sin jugar el Vida o muerte'); addLog(s, s.day, `⚔️ ${fname(id)} se baja: ${fname(P.b)} entra en ${ldef(L.key).name} sin jugar el Vida o muerte.`, 'gold'); }
}
export function uqReplace(s, key, oldId, newId, half){
  const L=s.leagues[key]; const i=L.competitors.indexOf(oldId); if(i<0 || L.competitors.includes(newId)) return false; const f=fby(newId);
  const from=(s.phase==='live' && L.played>0) ? L.played : 0;   // a mitad de temporada: solo las jornadas que faltan (y cobra la parte que le toca)
  let sal=half ? ascSal(f,key) : contractCost(f,key); if(from) sal=Math.round(sal*(nJ(key)-from)/nJ(key)/100)*100; state.company.money-=sal; s.fin.salaries+=sal;
  L.competitors[i]=newId; L.contracts[newId]=sal; if(from){ if(!L.subs) L.subs={}; L.subs[oldId]=newId; }
  L.rounds.forEach((r,ri)=>{ if(ri<from) return; r.forEach(m=>{ if(m.a===oldId) m.a=newId; if(m.b===oldId) m.b=newId; }); });
  L.pendingRep=(L.pendingRep||[]).filter(x=>x!==oldId); delete state.ui['draft_'+key];
  addLog(s, s.day, `${ldef(key).name}: ${f.name} entra en la plantilla en lugar de ${fname(oldId)}.`, 'gold');
  return true;
}
export function uqCandidates(s, key){ const L=s.leagues[key]; const bad=new Set([...(s.refused||[]), ...L.blocked, ...natKeys(s).flatMap(k=>poList(s.leagues[k]).filter(P=>!P.done).map(P=>P.b))]);   // los aspirantes del Vida o muerte no pueden ser sustitutos
  const fl=foreignLocked();   // sin la 1ª estrella (o en Pandemia) tampoco salen extranjeros como sustitutos
  return state.freestylers.filter(f=>(isWS(key) ? !L.competitors.includes(f.id) : !signedLeagueOf(s,f.id)) && !(fl && isForeignTo(key,f)) && !bad.has(f.id) && !isBanned(f) && !isJudgeId(s,f.id) && !isSpeakerId(s,f.id)).sort((a,b)=>b.fama-a.fama); }
export function uqAutoReplace(s, key){ const L=s.leagues[key]; (L.pendingRep||[]).slice().forEach(old=>{ const c=uqCandidates(s,key).filter(f=>f.country===fby(old).country)[0] || uqCandidates(s,key)[0]; if(c) uqReplace(s,key,old,c.id); }); }
export function uqApply(s, ev){
  const L=s.leagues[ev.key];
  if(ev.type==='refuse'){ const wasAsc=L.ascUp===ev.fid; uqRemove(s, L, ev.fid); const f=fby(ev.fid); if(!['no','tired','abroad','melody','streams'].includes(ev.kind)) f.exOffer=s.year;
    if(wasAsc){ const nx=ascNextFor(s, ev.key, ev.fid); if(nx){ uqReplace(s, ev.key, ev.fid, nx, true); ascBoost(s, nx, ev.key, 'en lugar de '+fname(ev.fid)); L.ascUp=nx; ev.ascRep=nx; ev.ascSrc=L.asc&&L.asc.src; ev.ascPos=L.asc.list.indexOf(nx); if(L.po && L.po.auto && L.po.b===nx){ const ch=ascNextFor(s, ev.key, nx); if(ch) L.po.b=ch; } } }
    addLog(s, ev.day, `${f.name} ${ev.kind==='concert'?'no puede compaginar la FMS con sus conciertos':ev.kind==='retired'?'está retirado de las batallas':ev.kind==='melody'?'le perdió el gusto a la compe y le agarró a la melodía': ev.kind==='tired'?'está cansado de competir y se toma un descanso de la FMS':ev.kind==='abroad'?'no quiere competir fuera de su país':ev.kind==='streams'?'no puede por el calendario de sus streams':'no está interesado en estar en la FMS'}: deja ${ldef(ev.key).name}.`, 'bad'); }
  else if(ev.type==='city'){ ev.done=true; ev.show=true; }
  else if(ev.type==='tension' || ev.type==='joaqui' || ev.type==='jincho' || ev.type==='ortiz' || ev.type==='spfor'){ const gone=id=>!L.competitors.includes(id) || (L.pendingRep||[]).includes(id); if(gone(ev.fid) || ((ev.type==='tension'||ev.type==='joaqui') && gone(ev.rival))){ ev.done=true; ev.show=false; } }
  else if(ev.type==='trf'){ ev.done=true; ev.show=true; const f=fby(ev.fid); if(f) addLog(s, ev.day, `${ev.res>0?'🌟':'📉'} ${f.name} ${ev.res>0?'ha sido un éxito':'ha sido un fracaso'} en ${ldef(ev.key).name}.`, ev.res>0?'good':'bad'); }
  else if(ev.type==='skone'){ ev.done=true; ev.show=true; addLog(s, ev.day, '🇲🇽 Skone triunfa en FMS México: la afición y los organizadores quieren que se quede otro año más.', 'good'); }
  else if(ev.type==='azuky'){ L.azukyFans=true; ev.done=true; ev.show=true; try{ unlockAch('azuky_fans'); }catch(e){} addLog(s, ev.day, `💢 Las fans de Azuky, enfadada con la empresa, cargan contra ${ldef(ev.key).name}: ${isPandemic()?'−15% de visitas':'−15% de taquilla'} el resto de la temporada.`, 'bad'); }
  else if(ev.type==='papo'){ ev.newSal=Math.round((L.contracts[ev.fid]||contractCost(fby(ev.fid),ev.key))*1.1/100)*100; }
  else if(ev.type==='prep'){ const a=fby(ev.fid), b=fby(ev.rival); [a,b].forEach(f=>{ if(f) f.hype=Math.round((f.hype||0)*0.95*10)/10; }); L.hype=clamp(L.hype*0.95,0,100); ev.done=true; ev.show=true;
    addLog(s, ev.day, `🕵️ Acusan a <b>${a.name}</b> de ganar a ${b?b.name:'su rival'} con preparadas. La comunidad carga contra los jueces.`, 'bad'); }
  else if(ev.type==='driu'){ [ev.fid, ev.rival].forEach(id=>{ const f=fby(id); if(f) f.hype=Math.round((f.hype||0)*0.9*10)/10; }); ev.done=true; ev.show=true;
    addLog(s, ev.day, `🤯 El público no ha entendido nada de la batalla de ${fname(ev.fid)} contra ${fname(ev.rival)}.`, 'bad'); }
  else if(ev.type==='zasko'){ const f=fby(ev.fid); if(!ev.good) f.hype=Math.round((f.hype||0)*0.85*10)/10; ev.done=true; ev.show=true;
    addLog(s, ev.day, ev.good?`🔥 Zasko tuvo un buen día.`:`😶 Zasko tuvo un mal día.`, ev.good?'good':'bad'); }
  else if(ev.type==='pairv'){ const m=L.rounds[ev.j][ev.mi]; if(m){ const before=m.views||0; m.views=Math.round(before*ev.mult); ev.before=before; ev.after=m.views; ev.a=m.a; ev.b=m.b;
      const inc=Math.round((m.views-before)*VIEW_RATE); state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; L.income+=inc; ev.inc=inc; }
    ev.done=true; ev.show=true; addLog(s, ev.day, ev.sub==='azuky'?'🌐 Azuky y Nota Roja rompen internet.':ev.sub==='rq'?'⚔️ Patrocinados de Quesada contra el Elegido de Gazir: la batalla gana visitas.':ev.sub==='metric'?`🔥 El 4x4 a métricas de ${fname(ev.a)} y ${fname(ev.b)} se hace viral.`:'👑 Batalla femenina: la batalla gana visitas.', 'good'); }
  else if(ev.type==='ego'){ const m=L.rounds[ev.j] && L.rounds[ev.j][ev.mi]; const f=fby(ev.fid);
    const loss = m ? Math.round((m.views||0)*VIEW_RATE*(1+djVal(ev.key,'ytmoney'))) : 0; ev.loss=loss;
    state.company.money-=loss; s.fin.income-=loss; s.fin.views=(s.fin.views||0)-loss; L.income-=loss;
    if(f) f.hype=Math.round(clamp((f.hype||0)+3,1,99)*10)/10; ev.done=true; ev.show=true;
    addLog(s, ev.day, `🤬 Mr. Ego soltó una burrada en directo: YouTube desmonetiza su batalla contra ${fname(ev.rival)} (−${moneyK(loss)}), pero su hype sube +3.`, 'bad'); }
  else if(ev.type==='factoria'){ ev.rows=L.competitors.map(id=>{ const f=fby(id); const h0=f.hype||0; f.hype=Math.round(clamp(h0*1.1,1,99)*10)/10; f.fama=Math.round(clamp(f.fama+1,1,99)); return [id,h0,f.hype]; }); ev.done=true; ev.show=true;
    addLog(s, ev.day, `📺 La Factoría ha hecho la previa de la J${ev.j+1} de ${ldef(ev.key).name}: +10% de hype y +1 de fama a tus competidores.`, 'good'); }
  else if(ev.type==='trabado'){ ev.done=true; ev.show=true; addLog(s, ev.day, `😶 Compare Flow se trabó durante toda la batalla contra ${fname(ev.rival)} (${ev.comp||''}).`, 'bad'); }
  else if(ev.type==='tech'){ const R=[...(L.rounds[ev.j]||[]), ...[L.exhib&&L.exhib[ev.j], L.fexhib&&L.fexhib[ev.j]].filter(x=>x&&x.m).map(x=>x.m)]; let lost=0;
    R.forEach(m=>{ if(!m || !m.views) return; const b=m.views; m.views=Math.round(b*0.8); lost+=b-m.views; });
    const money0=Math.round(lost*VIEW_RATE*(1+djVal(ev.key,'ytmoney'))); state.company.money-=money0; s.fin.income-=money0; s.fin.views=(s.fin.views||0)-money0; L.income-=money0; ev.lost=lost; ev.loss=money0; ev.done=true; ev.show=true;
    addLog(s, ev.day, `${TECH_EV[ev.v][0]} ${TECH_EV[ev.v][1]} en la J${ev.j+1} de ${ldef(ev.key).short}: −20% de visitas (−${moneyK(money0)}).`, 'bad'); }
  else if(ev.type==='porefuse'){ ev.done=true; ev.show=true; }
  else if(ev.type==='teamrq'){ const T=s.teamRQ; if(!T || !T.ids.length){ ev.done=true; ev.show=false; } else { ev.done=true; ev.show=true; T.shown=true; addLog(s, ev.day, `🔥 Team RQ: Rodrigo Quesada patrocina a ${T.ids.map(fname).join(', ')} esta temporada.`, 'gold'); } }
  else if(ev.type==='azecat'){ ev.done=true; ev.show=true; addLog(s, ev.day, `🎟️ Azuky agota las entradas en Ecatepec: +10 de nivel para ella en la J${ev.j+1}.`, 'good'); }
  else if(ev.type==='cdmx'){ ev.done=true; ev.show=true; addLog(s, ev.day, `🇲🇽 En Ciudad de México el público no dejó rapear a los extranjeros.${ev.skone?' Skone se libró.':''}`, 'bad'); }
  else if(ev.type==='intlgov'){ if(s.intl.played || s.intl.sede!==ev.from){ ev.done=true; ev.show=false; } else ev.opts=intlGovOpts(s, ev.from); }
  else if(ev.type==='marina'){ const R=L.rounds[ev.j]||[]; let lost=0; R.forEach(m=>{ if(!m.views) return; const b=m.views; m.views=Math.round(b*0.9); lost+=b-m.views; });
    const money0=Math.round(lost*VIEW_RATE*(1+djVal(ev.key,'ytmoney'))); state.company.money-=money0; s.fin.income-=money0; s.fin.views=(s.fin.views||0)-money0; L.income-=money0; ev.lost=lost; ev.loss=money0; ev.done=true; ev.show=true;
    addLog(s, ev.day, `🎙️ Marina se lió con el formato y alargó la J${ev.j+1} de ${ldef(ev.key).short}: −10% de visitas (−${moneyK(money0)}).`, 'bad'); }
  else if(ev.type==='monjes'){ [ev.a,ev.b].forEach(id=>{ const f=fby(id); if(f){ f.fama=Math.round(clamp(f.fama+5,1,99)); f.nivel=Math.round(clamp(f.nivel+3,1,99)); } }); ev.done=true; ev.show=true;
    addLog(s, ev.day, `🛐 Batalla de los Monjes: ${fname(ev.a)} vs ${fname(ev.b)}. El Under valenciano enloquece: +5 de fama y +3 de nivel para los dos.`, 'good'); }
  else if(ev.type==='tiago'){ const tg=ev.fid; const fixedOk=(x)=> isWSF(L.key) ? wsFeasible(L, [[tg,x]], []) : !!solveRounds(L.competitors, playedPairsOf(L), [[tg,x]], nJ(L.key)-L.played);
    const faced=new Set(L.rounds.slice(0,L.played).flat().filter(m=>m.a===tg||m.b===tg).map(m=>m.a===tg?m.b:m.a));
    const cands=shuffle(L.competitors.filter(x=>x!==tg && !faced.has(x))).filter(fixedOk);
    if(!cands.length || L.confirmed[ev.j]){ ev.done=true; ev.show=false; return; }
    const x=cands[0]; ev.rival=x; L.tiago={a:tg, b:x, j:ev.j};
    if(!L.manual && !isWSF(L.key)){ const sol=solveRounds(L.competitors, playedPairsOf(L), [[tg,x]], nJ(L.key)-L.played); if(sol) L.rounds=L.rounds.slice(0,L.played).concat(sol.map(r=>r.map(([a,b])=>({id:uid('m'), a, b, result:null})))); }
    ev.done=true; ev.show=true; addLog(s, ev.day, `💔 Se filtra que TiagoPZK está con la novia de ${fname(x)}. La polémica estalla.`, 'rb'); }
  else if(ev.type==='snub'){ ev.done=true; ev.show=true; { const f=fby(ev.fid); if(f) f.angry=s.year; }
    addLog(s, ev.day, `📄 ${fname(ev.fid)} saca un comunicado: quedó ${ev.pos}º en ${ldef(ev.prev).name} y no le has renovado.`, 'bad'); }
  else if(ev.type==='khan'){ ev.done=true; ev.show=true; addLog(s, ev.day, '📉 Un regreso decepcionante: Khan.', 'bad'); }
  else if(ev.type==='sweet'){ const f=fby(ev.fid); f.hype=Math.round((f.hype||0)*0.9*10)/10; ev.done=true; ev.show=true;
    addLog(s, ev.day, `😡 Los fans de Sweet Pain se enfadan en redes tras su derrota contra ${fname(ev.rival)}.`, 'bad'); }
  else if(ev.type==='ryker'){ const m=L.rounds[ev.j][ev.mi]; if(m){ const before=m.views||0; m.views=Math.round(before*1.35); ev.before=before; ev.after=m.views;
      const inc=Math.round((m.views-before)*VIEW_RATE); state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; L.income+=inc; ev.inc=inc; ev.edit=1000000+Math.round(Math.random()*1800000); }
    ev.done=true; ev.show=true; addLog(s, ev.day, `🎬 Ryker sube un edit del minuto de ${fname(ev.fid)}: la batalla se dispara.`, 'good'); }
  else if(ev.type==='reggae'){ const m=L.rounds[ev.j][ev.mi]; if(m){ const before=m.views||0; m.views=Math.round(before*1.1); ev.before=before; ev.after=m.views;
      const inc=Math.round((m.views-before)*VIEW_RATE); state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; L.income+=inc; ev.inc=inc; }
    ev.done=true; ev.show=true; addLog(s, ev.day, `🎶 ${fname(ev.fid)} se marcó un minutazo a puro reggae: la batalla gana visitas.`, 'good'); }
  else if(ev.type==='local'){ ev.ids.forEach(id=>{ const f=fby(id); if(f) f.hype=Math.round((f.hype||0)*0.9*10)/10; }); ev.done=true; ev.show=true;
    addLog(s, ev.day, `😤 Los fans se quejan del localismo con Aczino en el ${ev.comp==='fms'?INTL.name:RB_INT.name}: baja el hype.`, 'bad'); }
  else if(ev.type==='rival'){ const m= ev.comp==='fms' ? (ev.ri==='third' ? s.intl.bracket.third : s.intl.bracket.rounds[ev.ri][ev.mi]) : L.rounds[ev.j][ev.mi]; const before=m.views||0; m.views=Math.round(before*1.15); ev.before=before; ev.after=m.views;
    const inc=Math.round((m.views-before)*VIEW_RATE); state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; if(L) L.income+=inc; ev.inc=inc;
    const V=RIVAL_VARS[ev.v||0]; ev.done=true; ev.show=true; addLog(s, ev.day, `${V[0].split(' ')[0]} ${rivalFill(V[1],ev)} (+15% de visitas).`, ev.v===14?'bad':'good'); }
  else if(ev.type==='viral'){ const B = ev.comp==='fms' ? s.intl.bracket : s.rb.inter.bracket; const m = ev.ri==='third' ? B.third : B.rounds[ev.ri][ev.mi];
    const before=m.views||0; m.views=Math.round(before*(ev.comp==='fms'?1.5:1.25)); ev.before=before; ev.after=m.views;
    if(ev.comp==='fms'){ const inc=Math.round((m.views-before)*VIEW_RATE); state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; ev.inc=inc; }
    ev.done=true; ev.show=true; addLog(s, ev.day, `🌐 Chuty y Aczino rompen internet: su batalla no para de sumar visitas.`, 'gold'); }
  else if(ev.type==='unavail'){ const R=L.rounds[ev.j]; const m=R[ev.mi]; ev.mis=R.map((x,i)=>(x.a===ev.fid||x.b===ev.fid)?i:-1).filter(i=>i>=0); if(!ev.mis.includes(ev.mi)) ev.mis.push(ev.mi); ev.mis.forEach(i=>{ R[i].postponed=true; }); ev.rival = m.a===ev.fid ? m.b : m.a;
    addLog(s, ev.day, `${fname(ev.fid)} no estará en la J${ev.j+1} de ${ldef(ev.key).short}: ${ev.why||UQ_UNAV[fby(ev.fid).name].why||''}.`, 'bad'); }
  else if(ev.type==='recup'){ const m=L.rounds[ev.j][ev.mi]; const r=simulateFMSBattle(m, lvFn(L.key, leagueHasFx(L.key,'nivel')?2:0, false)); m.recup=true; m.postponed=false;
    m.views=Math.round(battleViews(m, 0.8*(1+0.08*state.company.stars))*0.5); m.views=Math.min(m.views, (fby(m.a).fama>=90||fby(m.b).fama>=90)?400000:100000); const inc=Math.round(m.views*VIEW_RATE);
    state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; L.income+=inc; ev.done=true; ev.show=true;
    addLog(s, ev.day, `Batalla recuperativa de ${ldef(ev.key).short}: ${fname(r.W.id)} gana a ${fname(r.Lo.id)} (${m.lb}).`, 'good'); }
}
export function uqAuto(s, ev){
  if(ev.type==='refuse'){ ev.done=true; }
  else if(ev.type==='papo'){ uqPapo(ev.id, papoCanPay(s,ev), true); }
  else if(ev.type==='fight' || ev.type==='navas' || ev.type==='spfor'){ uqFine(ev.id, false, true); }
  else if(ev.type==='ortiz'){ uqOrtiz(ev.id, isSandbox() || state.company.money>=ortizExtra(s,ev), true); }
  else if(ev.type==='gall'){ uqGallinero(ev.id, true, true); }
  else if(ev.type==='tension'){ uqTension(ev.id, 'ignore', true); }
  else if(ev.type==='joaqui'){ uqJoaqui(ev.id, 'swap', true); }
  else if(ev.type==='jincho'){ uqJincho(ev.id, jinchoCanPay(s,ev), true); }
  else if(ev.type==='intlgov'){ if(ev.opts && ev.opts.length) uqIntlGov(ev.id, pick(ev.opts), true); else ev.done=true; }
  else if(ev.type==='unavail'){ const g=exhibEligible(s, ev.key)[0]; const days=uqRecupDays(s, ev); uqSetUnavail(ev.id, g&&g.id, days[0], true); }
  else ev.done=true;
  ev.show=false;
}
export function uqCheckUnavailable(s, L, nd, lead){
  const round=L.rounds[L.played]; if(!round) return; lead=lead||5;
  const epIds=new Set(round.filter(m=>m.ep).map(m=>m.a));   // quien tiene batalla contra un extraplayer esa jornada nunca falta
  round.forEach((m,mi)=>{ if(m.postponed || m.ep) return; [m.a,m.b].forEach(id=>{ if(epIds.has(id)) return; const f=fby(id); const u=f&&UQ_UNAV[f.name]; if(!u || (u.noPandemic && isPandemic()) || (u.lead||5)!==lead || (u.first && L.played!==0) || (u.notFirst && L.played===0) || (u.notLast && L.played>=nJ(L.key)-1)) return;
    if(round.some(x=>x.postponed)) return;
    let why = typeof u.why==='function' ? u.why() : u.why;
    if(u.opts){ const used=new Set((s.uq||[]).filter(x=>x.type==='unavail' && x.fid===id).map(x=>x.why)); const left=u.opts.filter(o=>!used.has(o)); if(!left.length) return; why=pick(left); }
    if((s.uq||[]).some(x=>x.type==='unavail' && x.key===L.key && x.j===L.played)) return;   // una baja por jornada como mucho
    if(Math.random()<u.p) uqPush(s, {day:s.day, type:'unavail', key:L.key, j:L.played, mi, fid:id, jday:nd, why}); }); });
}
export function uqRecupDays(s, ev){
  const L=s.leagues[ev.key]; const dates=L.dates.slice().sort((a,b)=>a-b); const next=dates[ev.j+1]!=null?dates[ev.j+1]:Math.min(ev.jday+21, daysInYear(s.year)-1);
  const busy=new Set([...seasonEvents(s).map(e=>e.day), ...rbEventsList(s).map(e=>e.day), ...(s.under||[]).map(e=>e.day), ...((s.uq||[]).filter(x=>x.type==='recup').map(x=>x.day))]);
  if(rbOn(s)) busy.add(s.rb.inter.voteDay);
  const out=[]; for(let d=ev.jday+1; d<next; d++) if(!busy.has(d)) out.push(d);
  return out.length? out : [ev.jday+1];
}
export function uqSetUnavail(evId, guestId, day, silent){
  const s=cur(); const ev=s.uq.find(x=>x.id===evId); if(!ev||ev.done) return;
  if(!guestId || day==null){ pantalla.toast('Elige el invitado de la exhibición y la fecha de la recuperativa.'); return; }
  const L=s.leagues[ev.key]; const g=fby(guestId);
  if(!silent && uqExhibRefuses(s, g)){ pantalla.toast(refuseMsg(g,'hacer una exhibición')); state.ui.uqGuest=null; pantalla.showUQ(ev); return; }
  if(exNoPair(ev.rival, guestId)){ if(silent) return; pantalla.toast(exNoPairMsg(ev.rival, guestId)); state.ui.uqGuest=null; pantalla.showUQ(ev); return; }
  const cost=exhibCost(g, ev.key);
  state.company.money-=cost; s.fin.salaries+=cost; state.ui.uqGuest=null; state.ui.uqDay=null; state.ui.uqQ='';
  if(!L.fexhib) L.fexhib={}; L.fexhib[ev.j]={a:ev.rival, b:guestId, missing:ev.fid, cost, used:exOfferUse([g])};
  (ev.mis||[ev.mi]).forEach(i=>{ const m=L.rounds[ev.j][i]; if(!m) return; m.recupDay=+day; uqPush(s, {day:+day, type:'recup', key:ev.key, j:ev.j, mi:i}); });
  ev.done=true; if(!silent){ pantalla.closeModal(); pantalla.toast(`${fname(ev.rival)} hará exhibición contra ${g.name}. Recuperativa el ${fmtDay(s.year,+day)}.`); pantalla.render(); }
}
export var FIGHT_P=0.03, NAVAS_P=0.05;
export var FIGHT_TX={ 'Papo':['pegó una patada a','🦵'], 'Dtoke':['lanzó un pechazo a','💥'], 'El Menor':['ha escupido en mitad de la batalla a','💦'] };
export function uqBan(s, f, why){ if(!f) return; f.ban=s.year+1; f.banWhy=why; }
export function uqFine(evId, fine, silent){
  const s=cur(); const ev=s.uq.find(x=>x.id===evId); if(!ev||ev.done) return; const L=s.leagues[ev.key]; const f=fby(ev.fid), v=ev.rival&&fby(ev.rival);
  const pct=ev.type==='navas'?0.10:0.05; let msg='', angry=null; if(ev.type==='spfor') return uqSpFine(ev, fine, silent);
  if(fine){ const amt=Math.round((L.contracts[ev.fid]||0)*pct); state.company.money+=amt; s.fin.income+=amt;
    msg=`Multas a ${f.name}: recuperas ${money(amt)} (${Math.round(pct*100)}% de su sueldo).`;
    if(Math.random()<0.20){ angry=f; uqBan(s, f, 'por la multa'); } }
  else if(ev.type==='fight'){ msg=`Decides no multar a ${f.name}.`; if(v && Math.random()<0.20){ angry=v; uqBan(s, v, `por no defenderle cuando ${f.name} le agredió`); } }
  else msg=`Decides no multar a ${f.name}.`;
  if(angry) msg+=` 😠 ${angry.name} se ha enfadado: la temporada que viene no querrá estar en ninguna FMS (ni de participante, ni de extraplayer, ni de exhibición).`;
  addLog(s, ev.day, msg, angry?'bad':(fine?'good':''));
  ev.done=true; ev.res=msg;
  waAfterFine(ev, fine, angry, f, v, pct, L);
  if(!silent){ pantalla.render(); pantalla.waShow(ev); }
}
export function papoExtra(s, ev){ const L=s.leagues[ev.key]; return Math.max(0, (ev.newSal||0)-(L.contracts[ev.fid]||0)); }
export function papoCanPay(s, ev){ return isSandbox() || state.company.money>=papoExtra(s,ev); }
export function uqPapo(evId, accept, silent){
  const s=cur(); const ev=s.uq.find(x=>x.id===evId); if(!ev||ev.done) return; const L=s.leagues[ev.key];
  if(accept && !papoCanPay(s,ev)){ pantalla.toast('No tienes dinero suficiente para pagar a Papo.'); return; }
  if(accept){ const extra=ev.newSal-(L.contracts[ev.fid]||0); state.company.money-=extra; s.fin.salaries+=extra; L.contracts[ev.fid]=ev.newSal;
    addLog(s, ev.day, `Papo cobrará ${money(ev.newSal)} esta temporada.`, 'gold'); }
  else { uqRemove(s, L, ev.fid); addLog(s, ev.day, `Papo se va de ${ldef(ev.key).name}: "FMS no paga lo que Papo gana".`, 'bad'); }
  ev.done=true; waInit(ev); const M=ev.chats[0].msgs;
  if(accept){ M.push({w:'me', t:`Hecho, Papo. Cobrarás ${money(ev.newSal)} esta temporada.`}, {w:'them', t:'Papo sabía que lo entenderías 😎'}); }
  else { M.push({w:'me', t:'Lo siento, Papo. No podemos pagar eso.'}, {w:'them', t:'Pues Papo se va. FMS no paga lo que Papo gana.'}, {w:'sys', t:'Papo deja la liga: le devuelves el contrato y tienes que buscar sustituto.'}); ev.after='replace'; }
  ev.stage='done'; if(!silent){ pantalla.render(); pantalla.waShow(ev); }
}
export function uqZaskoRoll(s, L){ const z=state.freestylers.find(f=>f.name==='Zasko'); if(!z || !L.competitors.includes(z.id)) return null;
  const round=L.rounds[L.played]; if(!round || !round.some(m=>!m.postponed && (m.a===z.id||m.b===z.id))) return null;
  const r=Math.random(); if(r<0.15){ UQ_PERF[z.id]=14; return {id:z.id, good:true}; } if(r<0.30){ UQ_PERF[z.id]=-14; return {id:z.id, good:false}; } return null; }
export function uqViewMult(s, L, m, zk){ let v=1; if(m.gall) v*=1.4; if(zk && (m.a===zk.id||m.b===zk.id)) v*= zk.good?1.15:0.85;
  [m.a,m.b].forEach(id=>{ const r=trfRes(fby(id), L.key, s.year); if(r) v*= r>0?TRF_FX.good.views:TRF_FX.bad.views; }); return v; }
export function uqAfterJornada(s, L, round, d, zk){
  try{ jinchoCheck(s, L, d); spForfeitCheck(s, L, round, d); ortizCheck(s, L, round, d); tensionAfter(s, L, round, d); gallineroCheck(s, L, d); }catch(e){ console.error(e); }
  if(zk){ const zm=round.find(m=>m.a===zk.id||m.b===zk.id); const extra=zk.good && zm && zm.views ? Math.round(zm.views-zm.views/1.15) : 0;
    uqPush(s, {day:d+1, type:'zasko', key:L.key, fid:zk.id, good:zk.good, extra, inc:Math.round(extra*VIEW_RATE*(1+djVal(L.key,'ytmoney')))}); }
  // peleas en tarima (3%): Papo, Dtoke y El Menor contra su rival de la jornada
  round.forEach(m=>{ if(!m || !m.result || m.postponed) return; [m.a,m.b].forEach(id=>{ const f=fby(id); const k=f && FIGHT_TX[f.name]; if(!k || !L.competitors.includes(id)) return;
    const v=id===m.a?m.b:m.a; if(v && Math.random()<FIGHT_P) uqPush(s, {day:d+1, type:'fight', key:L.key, fid:id, rival:v}); }); });
  // Navas enseña el culo en mitad de la jornada (5%)
  { const nv=state.freestylers.find(f=>f.name==='Navas'); if(nv && L.competitors.includes(nv.id) && round.some(m=>m && m.result && (m.a===nv.id||m.b===nv.id)) && Math.random()<NAVAS_P)
      uqPush(s, {day:d+1, type:'navas', key:L.key, fid:nv.id}); }
  // Mr. Ego suelta una burrada en directo: YouTube desmonetiza su batalla (15%)
  { const R0=L.rounds[L.played]||[]; R0.forEach((m,mi)=>{ if(!m.result || m.postponed || !m.views) return; const eg=[m.a,m.b].map(fby).find(f=>f && f.name==='Mr. Ego');
      if(eg && Math.random()<0.15) uqPush(s, {day:d+1, type:'ego', key:L.key, j:L.played, mi, fid:eg.id, rival: m.a===eg.id?m.b:m.a}); }); }
  // TiagoPZK: una vez por temporada (30%), se filtra que está con la novia de un rival al que aún no se ha enfrentado
  { const tg=state.freestylers.find(f=>f.name==='TiagoPZK'); const next=L.played+2;   // jornada siguiente (1, 2, 3…)
    if(tg && !isWS(L.key) && L.competitors.includes(tg.id)){ if(!s.tiagoRoll) s.tiagoRoll={on:Math.random()<0.30, at:natWSF(L.key)?rint(2,4):rint(3,7)};
      if(s.tiagoRoll.on && !s.tiagoRoll.done && next===s.tiagoRoll.at && next<=nJ(L.key)){ s.tiagoRoll.done=true; uqPush(s, {day:d+1, type:'tiago', key:L.key, fid:tg.id, j:L.played+1}); } } }
  // Compare Flow se trabó (jornada o exhibición)
  { const exs=[L.exhib&&L.exhib[L.played], L.fexhib&&L.fexhib[L.played]].filter(x=>x&&x.m).map(x=>x.m);
    [...round, ...exs].forEach(m=>{ if(m && m.trabado && m.result) uqPush(s, {day:d+1, type:'trabado', key:L.key, fid:m.trabado, rival: m.a===m.trabado?m.b:m.a, ex:!!m.ex, comp:ldef(L.key).name}); }); }
  // Marina se lía con el formato: -10% de visitas en la jornada (20%)
  if(spkList(L).includes('Marina') && Math.random()<0.20) uqPush(s, {day:d+1, type:'marina', key:L.key, j:L.played});
  // Batalla de los Monjes: Ortiz contra Spolker
  { const exs=[L.exhib&&L.exhib[L.played], L.fexhib&&L.fexhib[L.played]].filter(x=>x&&x.m).map(x=>x.m);
    [...round, ...exs].forEach(m=>{ if(!m || !m.result) return; const n=[fby(m.a),fby(m.b)].map(f=>f&&f.name); if(n.includes('Ortiz') && n.includes('Spolker')) uqPush(s, {day:d+1, type:'monjes', key:L.key, fid:m.a, a:m.a, b:m.b}); }); }
  // enfrentamientos especiales (al día siguiente / a los dos días)
  const nm=id=>(fby(id)||{}).name; const R=L.rounds[L.played];
  const RQ=['Coloso','Alek','Segrelles','Navas','Triple R','Ander2K'], EL=['Dani VK','JM Serna','Dima'];
  const WOMEN=['NG','Azuky','Marithea','Sara Socas','Pandora','Sumeria','Necia','Bohemia','Piromana','Roma','Sandra','Eskai','Arcoiris','Adriana','Bellota','KMC','La Prima','La Joaqui','Valex','Cristonita'];
  round.forEach(m=>{ if(!m.result) return; const a=nm(m.a), b=nm(m.b); const mi=R.indexOf(m);
    if([a,b].includes('Azuky') && [a,b].includes('Nota Roja') && Math.random()<0.75) uqPush(s, {day:d+2, type:'pairv', sub:'azuky', mult:1.35, key:L.key, j:L.played, mi, fid:m.a});
    if((RQ.includes(a)&&EL.includes(b))||(RQ.includes(b)&&EL.includes(a))) uqPush(s, {day:d+1, type:'pairv', sub:'rq', mult:1.05, key:L.key, j:L.played, mi, fid:m.a});
    if(WOMEN.includes(a) && WOMEN.includes(b)) uqPush(s, {day:d+1, type:'pairv', sub:'women', mult:1.15, key:L.key, j:L.played, mi, fid:m.a});
    if(m.b && styleOf(fby(m.a))==='Métrico' && styleOf(fby(m.b))==='Métrico' && Math.random()<0.15) uqPush(s, {day:d+1, type:'pairv', sub:'metric', mult:1.3, key:L.key, j:L.played, mi, fid:m.a}); });
  const kh=state.freestylers.find(f=>f.name==='Khan');
  if(kh && L.played>=nJ(L.key)-1 && L.competitors.includes(kh.id)) uqPush(s, {day:d+1, type:'khan', key:L.key, fid:kh.id});
  [L.exhib&&L.exhib[L.played], L.fexhib&&L.fexhib[L.played]].forEach(x=>{ if(kh && x && x.m && (x.a===kh.id||x.b===kh.id)) uqPush(s, {day:d+1, type:'khan', key:L.key, fid:kh.id, ex:true}); });
  // Ryker: edit de un minutazo (7 días después)
  { const pl=round.filter(m=>m.result && m.d && m.d.s); if(pl.length){ const RS=roundsOf(pl[0]); const mins=RS.map((R,i)=>R.t==='min'?i:-1).filter(i=>i>=0);
      const ss=(m,r,sd)=>{ let t=0; for(let j=0;j<5;j++) t+=dScore(m,r,sd,j); return t; };
      const avg={}; mins.forEach(r=>{ let t=0,n=0; pl.forEach(m=>{ t+=ss(m,r,0)+ss(m,r,1); n+=2; }); avg[r]=t/n; });
      let best=null; pl.forEach(m=>[m.a,m.b].forEach((id,sd)=>{ if(!L.competitors.includes(id)) return; mins.forEach(r=>{ const ratio=ss(m,r,sd)/Math.max(1,avg[r]); if(!best||ratio>best.ratio) best={ratio, id, m}; }); }));
      if(best && best.ratio>=1.3){ const f=fby(best.id); const fk= f.fama>=85?1 : (f.fama>=75?0.45 : 0.1);
        if(Math.random()<0.7*fk+spkVal(L.key,'ryker')) uqPush(s, {day:d+7, type:'ryker', key:L.key, j:L.played, mi:L.rounds[L.played].indexOf(best.m), fid:best.id}); } } }
  // Sweet Pain pierde: sus fans se enfadan
  round.forEach((m,mi)=>{ if(!m.result) return; const Lo=fby(m.result.loser); if(Lo && Lo.name==='Sweet Pain' && Math.random()<0.2) uqPush(s, {day:d+1, type:'sweet', key:L.key, fid:Lo.id, rival:m.result.winner}); });
  // minutazo a puro reggae: si hizo un minuto por encima de la media de la jornada
  const played=round.filter(m=>m.result && m.d && m.d.s);
  if(played.length){ const RS=roundsOf(played[0]); const mins=RS.map((R,i)=>R.t==='min'?i:-1).filter(i=>i>=0);
    const sideSum=(m,r,sd)=>{ let t=0; for(let j=0;j<5;j++) t+=dScore(m,r,sd,j); return t; };
    const avg={}; mins.forEach(r=>{ let t=0,n=0; played.forEach(m=>{ t+=sideSum(m,r,0)+sideSum(m,r,1); n+=2; }); avg[r]=t/n; });
    played.forEach(m=>{ [m.a,m.b].forEach((id,sd)=>{ const f=fby(id); const p=f&&UQ_REGGAE[f.name]; if(!p) return;
      if(mins.some(r=>sideSum(m,r,sd)>avg[r]) && Math.random()<p) uqPush(s, {day:d+2, type:'reggae', key:L.key, j:L.played, mi:L.rounds[L.played].indexOf(m), fid:id}); }); }); }
  round.forEach(m=>{ if(!m.result) return; const W=fby(m.result.winner); const p=W&&UQ_PREP[W.name];
    if(p && Math.random()<p) uqPush(s, {day:d+3, type:'prep', key:L.key, fid:W.id, rival:m.result.loser});
    [m.a,m.b].forEach(id=>{ const f=fby(id); if(f && f.name==='Driu') uqPush(s, {day:d+1, type:'driu', key:L.key, fid:id, rival: id===m.a?m.b:m.a}); }); });
}
export function uqViral(s, B, comp, d){
  const ch=state.freestylers.find(f=>f.name==='Chuty'), ac=state.freestylers.find(f=>f.name==='Aczino'); if(!ch||!ac||!B) return;
  const is=m=>m && ((m.a===ch.id&&m.b===ac.id)||(m.a===ac.id&&m.b===ch.id));
  B.rounds.forEach((r,ri)=>r.forEach((m,mi)=>{ if(is(m)) uqPush(s, {day:d+1, type:'viral', comp, ri, mi, fid:ch.id}); }));
  if(is(B.third)) uqPush(s, {day:d+1, type:'viral', comp, ri:'third', mi:0, fid:ch.id});
}
export function uqClose(id){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(ev){ ev.show=false; if(ev.type==='refuse') ev.done=true; } pantalla.closeModal(); pantalla.liberarFondo(); pantalla.render(); }
export function pickReplace(key, old, id){ const s=cur(); const f=fby(id); const c=contractCost(f,key); if(state.company.money<c){ pantalla.toast(`No te llega: ${fname(id)} pide ${money(c)}.`); return; }
  const r=UQ_REFUSE[f.name]; if(r && !r.papo && !state.company.infinite && Math.random()<r.p-spkVal(key,'refuse')){ if(!s.refused) s.refused=[]; s.refused.push(id); if(r.kind && r.kind!=='melody' && r.kind!=='streams') f.exOffer=s.year;
    pantalla.toast(r.kind==='streams'?`${f.name} no puede por el calendario de sus streams.`:r.kind==='melody'?`${f.name}: "Le perdí el gusto a la compe y le agarré a la melodía."`:r.kind==='concert'?`${f.name} no puede compaginarlo con sus conciertos.`:r.kind==='retired'?`${f.name} está retirado de las batallas.`:`${f.name} tampoco está interesado en estar en la FMS.`); pantalla.showReplace(key); return; }
  uqReplace(s,key,old,id); state.ui.repQ=''; pantalla.closeModal(); const L=s.leagues[key]; if(L.pendingRep&&L.pendingRep.length) pantalla.showReplace(key); else { pantalla.toast(`${fname(id)} entra en ${ldef(key).name}.`); pantalla.render(); } }
// otros módulos no pueden reasignar estas variables directamente
export function ponerWsShort(valor){ WS_SHORT=valor; return valor; }
export function ponerUqPerf(valor){ UQ_PERF=valor; return valor; }
