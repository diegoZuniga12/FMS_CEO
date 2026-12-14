import { ascLeagueOf, ascOf, poActiveP, poList } from '../competiciones/ascenso.js'
import { SEDES, quality, rbOn } from '../competiciones/red-bull.js'
import { MFU } from '../competiciones/under.js'
import { INTL, isWS, ldef, natKeys } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { rint } from '../datos/generador-freestylers.js'
import { RQ_TRUE } from '../datos/textos/line-up.js'
import { contractCost } from '../economia/contratos.js'
import { leagueHasFx } from '../economia/patrocinadores.js'
import { FIGHT_TX, UQ_PERF, UQ_REFUSE, isBanned, uqBan, uqPush, uqRemove } from './unicos.js'
import { cur, fby, fname, state } from '../nucleo/estado.js'
import { mundo } from '../nucleo/ganchos.js'
import { money } from '../nucleo/fechas.js'
import { isSandbox } from '../nucleo/partida.js'
import { pantalla } from '../nucleo/puente.js'
import { isWoman } from '../redes/campeon.js'
import { fmsLabel } from '../simulacion/batallas-fms.js'
import { pairKey } from '../simulacion/enfrentamientos.js'
import { isWSF, nJ, shuffle } from '../simulacion/ligas.js'
import { signedLeagueOf } from '../simulacion/pretemporada.js'
import { venueName } from '../simulacion/sedes.js'
import { addLog } from '../simulacion/simulacion.js'
import { TRF_PTB } from '../simulacion/traspasos.js'
import { isSpeakerId, spkVal } from '../staff/hosts.js'
import { isJudgeId } from '../staff/jurados.js'

/* =========================================================================
   EVENTOS POR WHATSAPP: rechazos, multas, Papo, Ortiz, tensiones y la réplica de Sweet Pain
   ev.chats=[{fid, msgs:[{w:'them'|'me'|'sys', t}]}] · ev.ci = chat que se está viendo · ev.stage='done' tras decidir
========================================================================= */
export var WA_TYPES=['refuse','papo','fight','navas','spfor','ortiz','tension','joaqui','jincho'];
export function waTime(i){ const h=20+Math.floor(i/6)%4, m=(7+i*7)%60; return `${h}:${String(m).padStart(2,'0')}`; }
export function waRefuseTxt(ev, f){ const k=ev.kind; const L=ldef(ev.key).name;
  return k==='melody' ? ['Le perdí el gusto a la compe y le agarré a la melodía.','Este año no cuentes conmigo para '+L+'.']
    : k==='tired' ? ['Oye, te tengo que decir algo…', `Llevo ${ev.st||3} temporadas seguidas en ${L} y estoy cansado de competir.`, 'Necesito un descanso de la FMS. Lo siento 🙏']
    : k==='streams' ? ['Este año no puedo, tengo el calendario de streams a reventar 📺', `No me da la vida para ${L}. Lo siento.`]
    : k==='abroad' ? ['Me lo he pensado mejor.', `No quiero irme a competir a ${L}, prefiero quedarme en mi país.`, 'Perdona las molestias.']
    : k==='concert' ? ['Este año tengo la agenda llena de conciertos 🎤', 'No puedo compaginarlo con la FMS, lo siento.', 'Si algún día me cuadra una exhibición, hablamos.']
    : k==='retired' ? ['Gracias por contar conmigo, de verdad.', 'Pero ya estoy retirado de las batallas.']
    : k==='angry' ? ['Ya te avisé el año pasado.', `No voy a estar en ${L}. No cuentes conmigo.`]
    : k==='exh' ? [`Este año no voy a competir en ${L}.`, 'Pero si quieres alguna exhibición, te hago buen precio 😉']
    : ['Hola. Te escribo para decirte que este año no voy a estar en la FMS.', 'No me interesa, lo siento.']; }
export function waInit(ev){ if(ev.chats) return; const s=cur(); const f=fby(ev.fid); const L=s.leagues[ev.key]; const liga=ldef(ev.key).name; const T=t=>({w:'them', t}), S=t=>({w:'sys', t});
  let msgs=[];
  if(ev.type==='refuse'){ msgs=waRefuseTxt(ev,f).map(T);
    if(ev.ascRep) msgs.push(S(`Iba a ascender a ${liga}. Su sitio lo ocupa ${fname(ev.ascRep)}.`));
    else { msgs.push({w:'me', t:'Entendido. Suerte, de verdad.'}); msgs.push(S(`${f.name} deja ${liga}: le devuelves su contrato (${money(contractCost(f,ev.key))}).`)); ev.after='replace'; }
    ev.stage='done'; }
  else if(ev.type==='papo'){ msgs=[T('FMS no paga lo que Papo gana.'), T(`Este año Papo quiere cobrar ${money(ev.newSal)} en ${liga}.`), T('Tú decides 🃏')]; }
  else if(ev.type==='fight'){ const t=FIGHT_TX[f.name]||['agredió a','💥']; msgs=[S(`📰 En plena batalla de ${liga}, ${f.name} ${t[0]} ${fname(ev.rival)}. Las imágenes ya circulan por redes.`), T(f.name==='Papo'?'Papo es Papo. Se calentó la cosa.':'Se me fue la cabeza, lo sé…'), T('¿Qué va a pasar ahora?')]; }
  else if(ev.type==='navas'){ msgs=[S(`📰 En mitad de la jornada de ${liga}, Navas se bajó los pantalones y enseñó el culo a todo el público.`), T('JAJAJAJA'), T('Era para animar la jornada 🍑')]; }
  else if(ev.type==='spfor'){ msgs=[S(`📰 Sweet Pain no hizo la réplica contra ${fname(ev.rival)} en ${liga}: se bajó del escenario y la perdió 5-0.`), T('No estaba cómodo con la base, no me salía nada.'), T('Prefería no hacerla a hacer el ridículo.')]; }
  else if(ev.type==='ortiz'){ msgs=[S(`📰 Ortiz le ganó a Gazir y Gazir le ha despedido como editor de sus vídeos.`), T('Jefe, me he quedado sin el curro de editor por ganarle a Gazir 😅'), T(`Necesito que me subáis el sueldo un 15% (${money(ortizExtra(s,ev))} más) para compensarlo.`)]; }
  else if(ev.type==='tension'){ msgs=[T('Tenemos que hablar.'), T(`Desde la batalla de ${ev.since||'la temporada pasada'} con ${fname(ev.rival)} la cosa está muy mal.`), T(`Yo con ${fname(ev.rival)} no quiero compartir line up. Decide: entre él y yo.`)]; }
  else if(ev.type==='jincho'){ msgs=[T('Jefe, tengo un problema serio…'), T('Me van a meter en prisión por un tema de sustancias.'), T(`Si la empresa me paga la fianza (${money(jinchoBail(s,ev))}) puedo seguir en ${liga}.`)]; }
  else if(ev.type==='joaqui'){ const rv=fname(ev.rival), el=isWoman(ev.rival)?'ella':'él';
    msgs = (fby(ev.fid)||{}).name==='Papo' ? [T('Papo tiene que decirte una cosa.'), T(`Papo no comparte line up con ${rv}.`), T(`O ${el} o Papo. Tú decides 🃏`)]
      : (fby(ev.fid)||{}).name==='Mr. Ego' ? [T('Oye, tenemos un problema.'), T(`Yo no comparto liga con ${rv}. Ni de coña.`), T(`O ${el} o yo, tú verás.`)]
      : [T('Hola, te escribo por lo del line up.'), T(`No voy a competir en ${liga} si está ${rv}.`), T(`Elige: o ${el} o yo.`)]; }
  ev.chats=[{fid:ev.fid, msgs}]; ev.ci=0; }
export function waAfterFine(ev, fine, angry, f, v, pct, L){ waInit(ev); const M=ev.chats[0].msgs; const amt=Math.round((L.contracts[ev.fid]||0)*pct);
  if(fine){ M.push({w:'me', t:`Esto no puede volver a pasar. Te multamos con el ${Math.round(pct*100)}% de tu sueldo (${money(amt)}).`});
    M.push(angry===f ? {w:'them', t:'¿En serio? Pues la temporada que viene no cuentes conmigo. 😠'} : {w:'them', t:'Vale… lo entiendo. No volverá a pasar.'}); }
  else { M.push({w:'me', t:'Por esta vez lo dejamos pasar, pero que no se repita.'}, {w:'them', t:f.name==='Navas'?'Eres el mejor jefe 🍑':'Gracias, jefe. No volverá a pasar 🙏'}); }
  if(angry && angry!==f){ ev.chats.push({fid:angry.id, msgs:[{w:'them', t:`¿En serio no vais a hacer nada con ${f.name}?`}, {w:'them', t:'Me ha faltado al respeto delante de todo el mundo y la empresa no me apoya.'}, {w:'them', t:'La temporada que viene no contéis conmigo. 😠'}]}); }
  ev.stage='done'; }
export function waNext(id){ const ev=(cur().uq||[]).find(x=>x.id===id); if(!ev) return; ev.ci=(ev.ci||0)+1; pantalla.waShow(ev); }
/* ---------- Ortiz: le gana a Gazir y Gazir le despide como editor ---------- */
export function ortizExtra(s, ev){ const L=s.leagues[ev.key]; return Math.round((L.contracts[ev.fid]||0)*0.15/100)*100; }
export function uqOrtiz(id, pay, silent){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(!ev || ev.done) return; const L=s.leagues[ev.key]; const f=fby(ev.fid); waInit(ev); const M=ev.chats[0].msgs; const x=ortizExtra(s,ev);
  if(pay){ if(!isSandbox() && state.company.money<x){ pantalla.toast('No te llega el dinero.'); return; } state.company.money-=x; s.fin.salaries+=x; L.contracts[ev.fid]=(L.contracts[ev.fid]||0)+x;
    M.push({w:'me', t:`Hecho. Te subimos ${money(x)}.`}, {w:'them', t:'¡Gracias, jefe! Ahora a seguir ganándole a todos 💪'}); addLog(s, ev.day, `Ortiz cobrará ${money(x)} más tras quedarse sin el trabajo de editor de Gazir.`, ''); }
  else { M.push({w:'me', t:'Lo siento, Ortiz. No podemos subirte el sueldo.'});
    if(Math.random()<0.05){ uqBan(s, f, 'porque no le subiste el sueldo'); M.push({w:'them', t:'Pues nada. La temporada que viene no contéis conmigo. 😠'}); addLog(s, ev.day, '😠 Ortiz se enfada: la temporada que viene no querrá estar en ninguna FMS.', 'bad'); }
    else M.push({w:'them', t:'Vale… tocará buscarse la vida. 😕'}); }
  ev.done=true; ev.stage='done'; if(!silent){ pantalla.render(); pantalla.waShow(ev); } }
export function ortizCheck(s, L, round, d){ round.forEach(m=>{ if(!m.result || !m.b) return; const W=fby(m.result.winner), Lo=fby(m.result.loser);
  if(W && Lo && W.name==='Ortiz' && Lo.name==='Gazir' && L.competitors.includes(W.id) && L.contracts[W.id] && !(s.uq||[]).some(x=>x.type==='ortiz')) uqPush(s, {day:d+1, type:'ortiz', key:L.key, fid:W.id, rival:Lo.id}); }); }
/* ---------- lore: tensiones entre competidores (se guardan entre temporadas) ---------- */
export var TENSION_P=0.02, TENSION_LU_P=0.25;
export function tensionAfter(s, L, round, d){ if(!state.company.tensions) state.company.tensions=[];
  round.forEach(m=>{ if(!m.result || !m.b || m.ep) return; if(Math.random()>=TENSION_P) return; const k=pairKey(m.a,m.b); if(state.company.tensions.some(t=>t.k===k)) return;
    state.company.tensions.push({k, a:m.a, b:m.b, y:s.year, liga:ldef(L.key).short}); addLog(s, d, `⚡ ${fname(m.a)} y ${fname(m.b)} acaban mal después de su batalla: hay tensión entre los dos.`, 'bad'); }); }
export function tensionSeasonStart(s){ const T=state.company.tensions||[]; if(!T.length) return;
  natKeys(s).forEach(k=>{ const L=s.leagues[k]; T.forEach(t=>{ if(t.y>=s.year) return; if(!L.competitors.includes(t.a) || !L.competitors.includes(t.b)) return; if(Math.random()>=TENSION_LU_P) return;
    if((s.uq||[]).some(x=>x.type==='tension' && (x.k===t.k || [x.fid,x.rival].some(id=>id===t.a||id===t.b)))) return; const sp=Math.random()<0.5?t.a:t.b, ot=sp===t.a?t.b:t.a;
    if([sp,ot].some(id=>id===L.ascUp || poList(L).some(P=>P.a===id))) return;
    uqPush(s, {day:s.day, type:'tension', key:k, fid:sp, rival:ot, k:t.k, since:`${t.liga} ${t.y}`}); }); }); }
export function uqTension(id, choice, silent){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(!ev || ev.done) return; const L=s.leagues[ev.key]; const f=fby(ev.fid), o=fby(ev.rival); waInit(ev); const M=ev.chats[0].msgs;
  if(choice==='me'){ M.push({w:'me', t:`Me quedo contigo. ${o.name} no estará esta temporada.`}, {w:'them', t:'Sabía que harías lo correcto 🤝'}); uqRemove(s, L, o.id); ev.after='replace';
    ev.chats.push({fid:o.id, msgs:[{w:'them', t:`Me han dicho que me echáis por ${f.name}…`}, {w:'them', t:'Muy feo. Pues nada, suerte.'}]}); addLog(s, ev.day, `${o.name} sale de ${ldef(ev.key).name}: ${f.name} no quería compartir line up con él.`, 'bad'); }
  else if(choice==='other'){ M.push({w:'me', t:`Lo siento, me quedo con ${o.name}.`}, {w:'them', t:'Muy bien. Pues me bajo de la liga. Suerte.'}); uqRemove(s, L, f.id); ev.after='replace'; addLog(s, ev.day, `${f.name} sale de ${ldef(ev.key).name}: no quería compartir line up con ${o.name}.`, 'bad'); }
  else { M.push({w:'me', t:'Sois profesionales. Los dos os quedáis.'}); const r=Math.random();
    if(r<1/3){ M.push({w:'them', t:'Vale. Este año me quedo, pero la temporada que viene no cuentes conmigo. 😠'}); uqBan(s, f, `por obligarle a compartir line up con ${o.name}`); addLog(s, ev.day, `😠 ${f.name} se queda esta temporada, pero no querrá estar la que viene.`, 'bad'); }
    else if(r<2/3){ M.push({w:'them', t:'Bueno… me lo aguantaré. Pero que conste.'}); }
    else { M.push({w:'them', t:'Pues me bajo. No pienso compartir line up con él.'}); uqRemove(s, L, f.id); ev.after='replace'; addLog(s, ev.day, `${f.name} se baja de ${ldef(ev.key).name} por no compartir line up con ${o.name}.`, 'bad'); } }
  ev.done=true; ev.stage='done'; if(!silent){ pantalla.render(); pantalla.waShow(ev); } }
/* ---------- Vida o muerte: si el aspirante es de los que rechazan la FMS, puede bajarse; el de tu line up se queda ---------- */
export function poRefuseRoll(s){ if(state.company.infinite) return; natKeys(s).forEach(k=>{ const L=s.leagues[k]; poList(L).filter(poActiveP).forEach(P=>{ const f=fby(P.b); const r=f && UQ_REFUSE[f.name]; if(!r || r.papo) return;
    if(Math.random()>=Math.max(0, r.p-spkVal(k,'refuse'))) return; P.done=true; P.refused=true; P.winner=P.a; if(r.kind && r.kind!=='melody' && r.kind!=='streams') f.exOffer=s.year;
    uqPush(s, {day:s.day, type:'porefuse', key:k, fid:P.b, rival:P.a, kind:r.kind||'no'}); addLog(s, s.day, `⚔️ ${f.name} se baja del Vida o muerte de ${ldef(k).name}: ${fname(P.a)} se queda en la liga.`, 'bad'); }); }); }
/* ---------- Papo y La Joaqui no comparten line up (día 3 de la temporada; no en sandbox) ---------- */
// parejas que no comparten line up ni hacen exhibiciones entre sí
export var NO_PAIRS=[['Papo','La Joaqui'],['Mr. Ego','Swit Eme']];
export function exNoPair(a, b){ const n=[fby(a),fby(b)].map(f=>f&&f.name); return NO_PAIRS.some(([x,y])=>n.includes(x) && n.includes(y)); }
export function exNoPairMsg(a, b){ return `${fname(a)} y ${fname(b)} no quieren hacer una exhibición entre ellos.`; }
export function joaquiSeasonStart(s){ if(isSandbox()) return;
  NO_PAIRS.forEach(([x,y])=>{ const pa=state.freestylers.find(f=>!f.custom && f.name===x), jq=state.freestylers.find(f=>!f.custom && f.name===y); if(!pa || !jq) return;
    s.activeKeys.forEach(k=>{ const L=s.leagues[k]; if(!L.competitors.includes(pa.id) || !L.competitors.includes(jq.id)) return;
      const sp=Math.random()<0.5?pa.id:jq.id; uqPush(s, {day:s.day+3, type:'joaqui', key:k, fid:sp, rival:sp===pa.id?jq.id:pa.id}); }); }); }
export function uqJoaqui(id, choice, silent){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(!ev || ev.done) return; const L=s.leagues[ev.key]; const f=fby(ev.fid), o=fby(ev.rival); waInit(ev); const M=ev.chats[0].msgs; const liga=ldef(ev.key).name;
  if(choice==='swap'){ M.push({w:'me', t:`Entendido. ${o.name} no estará esta temporada.`}, {w:'them', t: f.name==='Papo' ? 'Papo sabía que lo entenderías 😎' : 'Gracias, de verdad 🙏'});
    uqRemove(s, L, o.id); uqBan(s, o, `por sacarle de ${liga} por ${f.name}`); ev.after='replace';
    ev.chats.push({fid:o.id, msgs:[{w:'them', t:`Me han dicho que me sacáis de ${liga} por ${f.name}…`}, {w:'them', t:'Me he enfadado mucho con la empresa. No contéis conmigo. 😠'}, {w:'sys', t:`${o.name} se ha enfadado con la empresa: la temporada que viene no querrá estar en ninguna FMS (ni de participante, ni de extraplayer, ni de exhibición).`}]});
    addLog(s, ev.day, `${o.name} sale de ${liga}: ${f.name} no quería compartir line up. 😠 ${o.name} se enfada con la empresa.`, 'bad'); }
  else { M.push({w:'me', t:'Sois profesionales. Los dos os quedáis.'}, {w:'them', t: f.name==='Papo' ? 'Pues Papo se baja. Papo no comparte line up con ella. 😠' : 'Pues me bajo de la liga. 😠'},
      {w:'sys', t:`${f.name} se ha enfadado con la empresa y deja ${liga}: le devuelves el contrato y tienes que buscar sustituto.`});
    uqRemove(s, L, f.id); uqBan(s, f, `por obligarle a compartir line up con ${o.name}`); ev.after='replace';
    addLog(s, ev.day, `😠 ${f.name} se enfada con la empresa y deja ${liga} por no compartir line up con ${o.name}.`, 'bad'); }
  ev.done=true; ev.stage='done'; if(!silent){ pantalla.render(); pantalla.waShow(ev); } }
/* ---------- Team RQ (solo con Ranking de ascenso): Quesada patrocina a unos cuantos aspirantes durante la temporada ---------- */
export var TEAM_RQ_POOL=['Alek','Segrelles','Navas','Fabiuki','Klenchos','Ortega','Ander2K','Mr Aaron','Davisito','Krisan','HDR','Coloso','Urko','KG','Dalia','CTZ','Anubis','Triple R','Necia','Ibán','Nocre','Niki DMT','Bellota','Snake','Rasta','Bigtamina','Scub','Driu','Peret','99','Nacho Argentino','Owen'];
export var RQ_RB_P=0.70, RQ_UNDER_P=0.80;
export function isTeamRQ(id, s){ s=s||cur(); return !!(s && s.teamRQ && s.teamRQ.ids.includes(id)); }
export function isRQ(id){ const f=fby(id); return !!(f && (RQ_TRUE.includes(f.name) || isTeamRQ(id))); }
export function teamRQSelect(s){ if(s.teamRQ || ascOf(s).mode!=='rank') return; const nat=natKeys(s).filter(k=>!isWS(k));
  const ok=TEAM_RQ_POOL.map(n=>state.freestylers.find(f=>!f.custom && f.name===n)).filter(f=>f && nat.includes(ascLeagueOf(f)) && !signedLeagueOf(s,f.id) && !isJudgeId(s,f.id) && !isSpeakerId(s,f.id) && !isBanned(f));
  if(!ok.length) return; const ids=shuffle(ok).slice(0, 4).map(f=>f.id); s.teamRQ={ids, shown:false};
  uqPush(s, {day:teamRQDay(s), type:'teamrq', key:nat[0]}); }
// se anuncia antes de la primera competición en la que influye (Under o Red Bull nacional)
export function teamRQDay(s){ const days=[...(s.under||[]).filter(e=>e.key!==MFU.key && !e.played).map(e=>e.day), ...(rbOn(s)? (s.rb.events||[]).map(e=>e.day) : [])].filter(d=>d!=null && d>0);
  return days.length ? Math.max(1, Math.min(...days)-1) : 1; }
export function teamRQFixDay(s){ const ev=(s.uq||[]).find(x=>x.type==='teamrq' && !x.done); if(ev) ev.day=Math.min(ev.day, teamRQDay(s)); }
export function rqUnderInject(ev, def, ids){ const s=cur(); if(!s || !s.teamRQ || !def || def.key===MFU.key) return;
  s.teamRQ.ids.forEach(id=>{ const f=fby(id); if(!f || ids.includes(id) || !mundo.permiso()(id)) return; if(!def.perCountry && !(def.countries||[]).includes(fHome(f))) return; if(Math.random()>=RQ_UNDER_P) return;
    if(def.perCountry && ids.some(x=>isTeamRQ(x) && (fby(x)||{}).country===f.country)) return;   // BDM: uno por país
    let i=def.perCountry ? ids.findIndex(x=>!isTeamRQ(x) && (fby(x)||{}).country===f.country) : -1;
    if(i<0){ const cand=ids.map((x,j)=>[x,j]).filter(([x])=>!isTeamRQ(x)).sort((a,b)=>quality(fby(a[0]))-quality(fby(b[0]))); if(cand.length) i=cand[0][1]; }
    if(i>=0) ids[i]=id; else if(ids.length<(def.size||16)) ids.push(id); }); }
export function rqExBoost(L){ if(!leagueHasFx(L.key,'rq')) return; [L.exhib&&L.exhib[L.played], L.fexhib&&L.fexhib[L.played]].forEach(x=>{ if(!x) return; [x.a,x.b].forEach(id=>{ const f=fby(id); if(!f) return;
  const b=isRQ(id) ? 6 : (f.fama<81 ? 4 : 0); if(b) UQ_PERF[id]=(UQ_PERF[id]||0)+b; }); }); }
/* ---------- El Jincho entra en prisión (90% por temporada; nunca antes de la J1 ni de la última) ---------- */
export var JINCHO_P=0.90;
export function jinchoSeasonStart(s){ const jf=state.freestylers.find(f=>f.name==='El Jincho'); if(!jf) return;
  s.activeKeys.forEach(k=>{ const L=s.leagues[k]; const n=nJ(k); if(!L.competitors.includes(jf.id) || n<3) return; if(Math.random()<JINCHO_P) L.jincho={at:rint(1, n-2)}; }); }
export function jinchoCheck(s, L, d){ const J=L.jincho; if(!J || J.done || L.played+1!==J.at) return; const jf=state.freestylers.find(f=>f.name==='El Jincho');
  if(!jf || !L.competitors.includes(jf.id) || !L.contracts[jf.id] || (L.pendingRep||[]).includes(jf.id)) return; J.done=true;
  uqPush(s, {day:d+2, type:'jincho', key:L.key, fid:jf.id}); }
export function jinchoBail(s, ev){ const L=s.leagues[ev.key]; return Math.max(2000, Math.round((L.contracts[ev.fid]||0)*0.5/100)*100); }
export function jinchoCanPay(s, ev){ return isSandbox() || state.company.money>=jinchoBail(s,ev); }
export function uqJincho(id, pay, silent){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(!ev || ev.done) return; const L=s.leagues[ev.key]; const f=fby(ev.fid); waInit(ev); const M=ev.chats[0].msgs; const liga=ldef(ev.key).name; const bail=jinchoBail(s,ev);
  if(pay){ if(!jinchoCanPay(s,ev)){ pantalla.toast('No tienes dinero suficiente para pagar la fianza.'); return; } state.company.money-=bail; s.fin.salaries+=bail;
    M.push({w:'me', t:`Pagamos la fianza (${money(bail)}). Sigues en ${liga}.`}, {w:'them', t:'Gracias, jefe. No te voy a fallar 🙏'}); addLog(s, ev.day, `🚔 La empresa paga la fianza de El Jincho (${money(bail)}): sigue en ${liga}.`, ''); }
  else { const n=nJ(ev.key), left=Math.max(0, n-L.played); const ref=Math.round((L.contracts[ev.fid]||0)*left/n/100)*100;
    state.company.money+=ref; s.fin.salaries-=ref; delete L.contracts[ev.fid]; if(!L.pendingRep) L.pendingRep=[]; L.pendingRep.push(ev.fid); if(!s.refused) s.refused=[]; s.refused.push(ev.fid); ev.after='replace';
    M.push({w:'me', t:'Lo siento. No podemos pagar la fianza.'}, {w:'them', t:'Lo entiendo… Suerte con la liga.'}, {w:'sys', t:`El Jincho deja ${liga}: recuperas ${money(ref)} de su sueldo (las ${left} jornadas que faltan) y tienes que buscar sustituto.`});
    addLog(s, ev.day, `🚔 El Jincho entra en prisión y deja ${liga}.`, 'bad'); }
  ev.done=true; ev.stage='done'; if(!silent){ pantalla.render(); pantalla.waShow(ev); } }
/* ---------- FMS México: Azuky en Ecatepec (día antes) y Ciudad de México ---------- */
export function azEcatCheck(s, L, d){ if(venueName(L, L.played)!=='Ecatepec') return; const az=state.freestylers.find(f=>f.name==='Azuky'); if(!az) return;
  const R=L.rounds[L.played]||[]; const inLg=R.some(m=>m && m.b && !m.postponed && (m.a===az.id||m.b===az.id));
  const inEx=[L.exhib&&L.exhib[L.played], L.fexhib&&L.fexhib[L.played]].some(x=>x && (x.a===az.id||x.b===az.id));
  if(!inLg && !inEx) return; L.azEcat={j:L.played, id:az.id}; uqPush(s, {day:d, type:'azecat', key:L.key, fid:az.id, j:L.played, ex:!inLg}); }
export var CDMX_PTB=1.12;
export function cdmxRoll(s, L, round){ if(L.key!=='fms_mexico' || venueName(L, L.played)!=='Ciudad de México') return null;
  const isMx=f=>f && fHome(f)==='México', exempt=f=>f && f.name==='Skone';
  if(!L.competitors.some(id=>{ const f=fby(id); return f && !isMx(f) && !exempt(f); })) return null;   // todo mexicanos (+ Skone): no pasa nada
  round.forEach(m=>{ if(!m || !m.b || m.postponed) return; const A=fby(m.a), B=fby(m.b); if(!A || !B) return;
    if(isMx(A) && !isMx(B) && !exempt(B)) TRF_PTB[A.id]=(TRF_PTB[A.id]||1)*CDMX_PTB;
    if(isMx(B) && !isMx(A) && !exempt(A)) TRF_PTB[B.id]=(TRF_PTB[B.id]||1)*CDMX_PTB; });
  return {skone: L.competitors.some(id=>exempt(fby(id)))}; }
/* ---------- fallos técnicos en México, Chile y Colombia (10%) ---------- */
export var TECH_P=0.10, TECH_EV=[['📡','Hubo errores de audio en la transmisión','Errores de audio en la transmisión'],['📴','Se cayó el directo unos minutos','Se cayó el directo'],['💡','Se fue la luz en el recinto','Se fue la luz en el recinto']];
/* ---------- el gobierno no quiere la Internacional (20% por temporada; nunca en España) ---------- */
export var INTL_GOV_P=0.20;
export function intlGovOpts(s, from){ const i=state.seasons.indexOf(s); const pv=i>0 ? state.seasons[i-1] : null; const prev=pv && pv.intlEnabled && pv.intl ? pv.intl.sede : null;
  return SEDES.filter(c=>c!=='España' && c!==from && c!==prev); }
export function intlGovSeasonStart(s){ if(!s.intlEnabled || !s.intl || s.intl.date==null || !s.intl.sede || s.intl.sede==='España' || s.intlGov) return; s.intlGov=true;
  if(Math.random()>=INTL_GOV_P) return; const day=Math.max(s.day+1, s.intl.date-rint(75,110)); if(day>=s.intl.date-20) return;
  uqPush(s, {day, type:'intlgov', key:INTL.key, from:s.intl.sede}); }
export function uqIntlGov(id, c, silent){ const s=cur(); const ev=(s.uq||[]).find(x=>x.id===id); if(!ev || ev.done) return;
  if(c && (ev.opts||[]).includes(c)){ s.intl.sede=c; ev.to=c; addLog(s, ev.day, `🏛️ El gobierno de ${ev.from} no quiere la Internacional: el ${INTL.name} se muda a <b>${c}</b>.`, 'bad'); }
  ev.done=true; ev.show=false; if(!silent){ pantalla.closeModal(); pantalla.liberarFondo(); pantalla.render(); } }
/* ---------- Sweet Pain se baja de la réplica (3%) ---------- */
export function spForfeitCheck(s, L, round, d){ const j=L.played, n=nJ(L.key); if(isWSF(L.key) ? j>=3 : j>=n-4) return;
  round.forEach(m=>{ if(!m.result || !m.result.tiebreak || !m.b) return; const sp=[m.a,m.b].find(id=>(fby(id)||{}).name==='Sweet Pain'); if(!sp || !L.competitors.includes(sp) || !L.contracts[sp]) return; if(Math.random()>=0.03) return;
    const rv=sp===m.a?m.b:m.a; m.result.winner=rv; m.result.loser=sp; if(m.d) m.d.h = rv===m.a ? [5,0] : [0,5]; m.lb=(typeof fmsLabel==='function'?fmsLabel(m):'Réplica')+' (no la hizo)';
    uqPush(s, {day:d+1, type:'spfor', key:L.key, fid:sp, rival:rv}); }); }
export function uqSpFine(ev, fine, silent){ const s=cur(); const L=s.leagues[ev.key]; const f=fby(ev.fid), v=fby(ev.rival); waInit(ev); const M=ev.chats[0].msgs; const pct=0.05; const amt=Math.round((L.contracts[ev.fid]||0)*pct);
  if(fine){ state.company.money+=amt; s.fin.income+=amt; M.push({w:'me', t:`No puedes bajarte de una réplica. Te multamos con el 5% de tu sueldo (${money(amt)}).`});
    if(Math.random()<0.10){ if(Math.random()<0.5){ const left=Math.max(0, nJ(ev.key)-L.played); const ref=Math.round((L.contracts[ev.fid]||0)*left/nJ(ev.key)/100)*100;
        M.push({w:'them', t:'¿Multa? Pues me bajo de la liga. Ahí os quedáis.'}, {w:'sys', t:`Sweet Pain deja ${ldef(ev.key).name}: recuperas ${money(ref)} de su sueldo (las ${left} jornadas que faltan) y tienes que buscar sustituto.`});
        state.company.money+=ref; s.fin.salaries-=ref; delete L.contracts[ev.fid]; if(!L.pendingRep) L.pendingRep=[]; L.pendingRep.push(ev.fid); if(!s.refused) s.refused=[]; s.refused.push(ev.fid); ev.after='replace'; f.angry=s.year;
        addLog(s, ev.day, `😠 Sweet Pain se baja de ${ldef(ev.key).name} tras la multa.`, 'bad'); }
      else { uqBan(s, f, 'por la multa de la réplica'); M.push({w:'them', t:'Vale. Pero la temporada que viene no contéis conmigo. 😠'}); addLog(s, ev.day, '😠 Sweet Pain se enfada por la multa: la temporada que viene no querrá estar en ninguna FMS.', 'bad'); } }
    else M.push({w:'them', t:'Vale… me lo merezco. No volverá a pasar.'}); }
  else { M.push({w:'me', t:'Esta vez no te multamos, pero no vuelvas a hacerlo.'}, {w:'them', t:'Gracias, jefe 🙏'});
    if(v && Math.random()<0.35){ uqBan(s, v, 'porque la empresa no le apoyó cuando Sweet Pain no hizo la réplica'); ev.chats.push({fid:v.id, msgs:[{w:'them', t:'Sweet Pain no hizo la réplica y no le decís nada.'}, {w:'them', t:'Me ha faltado al respeto y siento que la empresa no me ha apoyado.'}, {w:'them', t:'La temporada que viene no contéis conmigo. 😠'}]}); addLog(s, ev.day, `😠 ${v.name} se enfada: siente que la empresa no le apoyó.`, 'bad'); } }
  ev.done=true; ev.stage='done'; if(!silent){ pantalla.render(); pantalla.waShow(ev); } }
