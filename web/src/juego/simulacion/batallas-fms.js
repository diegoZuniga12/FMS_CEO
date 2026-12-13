import { INTL, ldef, nrm } from '../datos/constantes.js'
import { STYLES, styleOf } from '../datos/estilos.js'
import { clamp, gauss, rint } from '../datos/generador-freestylers.js'
import { UQ_PERF, WS_SHORT } from '../eventos/unicos.js'
import { cur, fby, fname, state } from '../nucleo/estado.js'
import { pairKey } from './enfrentamientos.js'
import { battleHype, hypeOf, isUpset } from './simulacion.js'
import { TRF_PTB } from './traspasos.js'
import { jdBias, jdBy, jdList, jdLvBattle } from '../staff/jurados.js'

/* =========================================================================
   BATALLAS FMS: 4 rondas, 5 jueces, PTB, réplicas y mano alzada
========================================================================= */
export const ROUND_SETS = {
  short:[{n:'Random Mode',t:'random',max:10,min:1},{n:'Primer minuto libre',t:'min',max:10,min:1},{n:'Segundo minuto libre',t:'min',max:10,min:1},{n:'Deluxe',t:'deluxe',max:10,min:1}],
  long:[{n:'Easy Mode',t:'easy',max:30,min:0},{n:'Hard Mode',t:'hard',max:30,min:0},{n:'Temáticas',t:'tema',max:44,min:0},{n:'Random Mode',t:'random',max:38,min:0},
        {n:'Primer minuto libre',t:'min',max:30,min:0},{n:'Segundo minuto libre',t:'min',max:30,min:0},{n:'Deluxe',t:'deluxe',max:42,min:0}]
};
export const FMS_ROUNDS = ROUND_SETS.short.map(r=>r.n);
export const TIEP_S=0, TIEP_L=0.1;
export const PAIR_DEADLINE=10;   // días de antelación para tener los cruces
export function roundsOf(m){ return (m && m.d && m.d.f==='L') ? ROUND_SETS.long : ROUND_SETS.short; }
export function seasonFormat(s){ return (s && s.format==='long') ? 'long' : 'short'; }
export let TICKET_MULT = 1.8;     // taquilla reforzada
export let VIEW_RATE = 0.006;     // € por visita de YouTube
export function scoreChar(n){ return String.fromCharCode(96+n); }
export function dScore(m, r, side, j){ const v=m.d.s.charCodeAt(r*10+side*5+j)-96; return m.d.e===2 ? v/2 : v; }
export function fpt(n){ return Number.isInteger(n) ? n.toLocaleString('es-ES') : n.toLocaleString('es-ES',{minimumFractionDigits:1, maximumFractionDigits:1}); }
// PTB: a cada competidor no le cuentan el juez que más le puntúa ni el que menos (cuentan 3 de 5)
export function countedJudges(m, sd){ const T=[0,1,2,3,4].map(j=>{ let t=0; for(let r=0;r<roundsOf(m).length;r++) t+=dScore(m,r,sd,j); return [j,t]; });
  T.sort((a,b)=>a[1]-b[1]); return new Set(T.slice(1,4).map(x=>x[0])); }
export function battlePTB(m){ if(m.pt) return m.pt; if(m.d && m.d.s){ const p=ptbOf(m); if(p) m.pt=[Math.round(p[0]*2)/2, Math.round(p[1]*2)/2]; return m.pt||null; } return null; }   // se guarda en la batalla para que no se pierda al limpiar temporadas viejas
export function ptbOf(m){ if(!m.d||!m.d.s) return null; const nr=roundsOf(m).length; const t=[0,0];
  for(let sd=0;sd<2;sd++){ const cj=countedJudges(m,sd); for(let r=0;r<nr;r++) for(const j of cj) t[sd]+=dScore(m,r,sd,j); } return t; }
export function judgeTotals(m){ const A=[0,0,0,0,0], B=[0,0,0,0,0]; const nr=roundsOf(m).length; for(let r=0;r<nr;r++) for(let j=0;j<5;j++){ A[j]+=dScore(m,r,0,j); B[j]+=dScore(m,r,1,j); } return [A,B]; }
export function votesAB(m){
  if(!m.d) return m.result&&m.result.tiebreak ? 'Réplica' : '';
  const v=m.d.v; const nA=[...v].filter(x=>x==='A').length, nB=[...v].filter(x=>x==='B').length, nR=[...v].filter(x=>x==='R').length;
  if(m.d.h){ const aW=m.result.winner===m.a; const ha=aW?m.d.h[0]:m.d.h[1], hb=aW?m.d.h[1]:m.d.h[0]; return `Réplica · mano alzada ${ha}-${hb}`; }
  return `${nA}-${nB}${nR?` (${nR} réplica${nR>1?'s':''})`:''}`;
}
export function fmsLabel(m){
  if(!m.d) return m.result&&m.result.tiebreak ? 'Réplica' : '';
  const v=m.d.v; const aW=m.result.winner===m.a;
  const nA=[...v].filter(x=>x==='A').length, nB=[...v].filter(x=>x==='B').length, nR=[...v].filter(x=>x==='R').length;
  if(m.d.h) return `Réplica · mano alzada ${m.d.h[0]}-${m.d.h[1]}`;
  const w=aW?nA:nB, l=aW?nB:nA;
  return `${w}-${l}${nR?` (${nR} réplica${nR>1?'s':''})`:''}`;
}
export function simulateFMSBattle(m, lvB){
  const A=fby(m.a), B=fby(m.b); lvB=lvB||0;
  { const cf=[A,B].find(f=>f && f.name==='Compare Flow'); if(cf && m.trabado==null && Math.random()<0.25) m.trabado=cf.id; }
  const fa=gauss()*7, fb=gauss()*7;     // forma del día: no siempre se rinde al nivel
  const fmt=WS_SHORT ? 'short' : seasonFormat(cur()); const RS=ROUND_SETS[fmt];
  const SA=STYLES[styleOf(A)], SB=STYLES[styleOf(B)];
  const jkey=(lvB && lvB.key) || null; const JD=jkey ? jdList(cur(), jkey).map(jdBy) : [];
  const jxA=jdLvBattle(jkey,A,B), jxB=jdLvBattle(jkey,B,A);
  const perf=(F,S,form,rt)=>{
    if(F.name==='Khan') return 47.5 + form*0.4 + gauss()*4;    // PTB muy bajo (60-120 en formato largo)
    if(F.name==='Compare Flow' && m.trabado===F.id) return F.nivel - 26 + form*0.3 + gauss()*4;   // se traba toda la batalla
    let p=F.nivel+(F===A?jxA:jxB)+(typeof lvB==='function'?lvB(F.id):lvB)+form+gauss()*8*S.v+(S.m[rt]||0)+((S.fmt&&S.fmt[fmt])||0)+(UQ_PERF[F.id]||0);
    if(S.spike && Math.random()<0.12) p+=11; return p; };
  let s='';
  const tA=[0,0,0,0,0], tB=[0,0,0,0,0];
  for(const R of RS){
    const pa=perf(A,SA,fa,R.t), pb=perf(B,SB,fb,R.t);
    // escala 1-10. Largo: notas más bajas (como en la FMS real, ~35% del máximo de media)
    const ba = fmt==='long' ? 3.5+(pa-80)*0.07 : 6.4+(pa-78)/11, bb = fmt==='long' ? 3.5+(pb-80)*0.07 : 6.4+(pb-78)/11;
    const k=R.max/10; const tieP = fmt==='long' ? TIEP_L : TIEP_S;
    const sc=x=>{ let v=clamp(Math.round(x*k*2)/2,R.min,R.max);   // medios puntos
      if(v>=R.max && Math.random()<0.93) v=R.max-(Math.random()<0.6?0.5:1);   // la nota máxima es rarísima
      return v; };
    const ra=[], rb=[];
    for(let j=0;j<5;j++){
      let sa=sc((ba+jdBias(JD[j],A)+gauss()*0.5)*(TRF_PTB[A.id]||1)), sb=sc((bb+jdBias(JD[j],B)+gauss()*0.5)*(TRF_PTB[B.id]||1));
      if(Math.abs(ba-bb)<1.5 && Math.random()<tieP){ const x=sc((ba+bb)/2+gauss()*0.5); sa=sb=x; }
      if(JD[j] && JD[j].reverse){ const t=sa; sa=sb; sb=t; }   // Juancin
      if(JD[j] && JD[j].random && Math.random()<0.5){ const t=sa; sa=sb; sb=t; }   // Lebni: vota a suertes
      { const J=JD[j]; const fc=J && J.favCountry; const fv=J && J.fav;
        const stS=F=>J && (J.favStyle||J.hateStyle) ? ((styleOf(F)===J.favStyle?1:0)-(styleOf(F)===J.hateStyle?1:0)) : 0; const dS=stS(A)-stS(B);   // Navas: Disonante sí, Ingenio no (mismo estilo: neutral)
        const fA = (fv && nrm(fv)===nrm(A.name)) || (fc && A.country===fc && B.country!==fc) || dS>0, fB = (fv && nrm(fv)===nrm(B.name)) || (fc && B.country===fc && A.country!==fc) || dS<0;
        if(fA || fB){ const mg=fmt==='long'?2:0.5;   // siempre vota a su favorito
          if(fA && sa<sb+mg){ if(sa<sb){ const t=sa; sa=sb; sb=t; } if(sa<sb+mg){ if(sa+mg<=R.max) sa+=mg; else sb=Math.max(R.min, sb-mg); } }
          if(fB && sb<sa+mg){ if(sb<sa){ const t=sa; sa=sb; sb=t; } if(sb<sa+mg){ if(sb+mg<=R.max) sb+=mg; else sa=Math.max(R.min, sa-mg); } } }
        { const sA=stS(A); if(sA && sA===stS(B)){ const dd=(fmt==='long'?6:2)*(sA>0?1:-1);   // Navas: dos Disonantes -> notas infladas; dos Ingenios -> notas hundidas
            sa=clamp(sa+dd, R.min, R.max); sb=clamp(sb+dd, R.min, R.max); } } }
      { const kA=A.name==='Khan' && B.name!=='Khan', kB=B.name==='Khan' && A.name!=='Khan', st=fmt==='long'?1:0.5;   // Khan: todos los jueces le puntúan por debajo del rival
        if(kA && sa>=sb){ const t=sa; sa=sb; sb=t; if(sa>=sb){ if(sb+st<=R.max) sb+=st; else sa=Math.max(R.min, sa-st); } }
        if(kB && sb>=sa){ const t=sb; sb=sa; sa=t; if(sb>=sa){ if(sa+st<=R.max) sa+=st; else sb=Math.max(R.min, sb-st); } } }
      ra.push(sa); rb.push(sb); tA[j]+=sa; tB[j]+=sb;
    }
    s+=ra.map(x=>scoreChar(x*2)).join('')+rb.map(x=>scoreChar(x*2)).join('');
  }
  // réplica si la diferencia de un juez es de 1,5 o menos (corto) o de 5 o menos (largo); a partir de 2 / 5,5 es victoria directa
  const RT = fmt==='long' ? 5 : 1.5;
  let v=''; for(let j=0;j<5;j++) v+= tA[j]-tB[j]>RT?'A':(tB[j]-tA[j]>RT?'B':'R');
  const nA=[...v].filter(x=>x==='A').length, nB=[...v].filter(x=>x==='B').length, nR=[...v].filter(x=>x==='R').length;
  let aWins, h=null, tiebreak=false;
  if(nA<3 && nB<3){   // sin 3 votos para nadie → réplica (p. ej. 2-2-1 o 2 votos + 2 réplicas + 1)
    tiebreak=true;
    const p=1/(1+Math.pow(10,((B.nivel+fb)-(A.nivel+fa))/18));
    let ha=0; for(let j=0;j<5;j++) if(Math.random()<p) ha++;
    aWins=ha>=3; h=aWins?[ha,5-ha]:[5-ha,ha];
  } else aWins=nA>nB;
  if(A.name==='Khan' && B.name!=='Khan') aWins=false; else if(B.name==='Khan' && A.name!=='Khan') aWins=true;
  if(tiebreak && (A.name==='Khan')!==(B.name==='Khan')){ const hw=rint(3,5); h=aWins?[hw,5-hw]:[5-hw,hw]; }   // la réplica también la pierde Khan
  const W=aWins?A:B, Lo=aWins?B:A;
  m.d={s, v, h, e:2}; if(fmt==='long') m.d.f='L';
  m.result={winner:W.id, loser:Lo.id, tiebreak};
  battleHype(W, Lo);
  m.lb=fmsLabel(m);
  return {upset:(Lo.nivel-W.nivel)>=10, tiebreak, W, Lo};
}
// visitas de YouTube: la fama es lo que más pesa, luego el hype y un poco el nivel
// batallas repetidas temporada tras temporada: a partir de la 3ª seguida, -10% de visitas por temporada
export const PAIR_CACHE={};
export var RIVALS=[['Chuty','Gazir'],['Chuty','Aczino'],['Chuty','Cacha'],['Cacha','Papo'],['Cacha','Abel'],['Cacha','Wos'],['Wos','Aczino'],['Navas','Gazir'],['Navas','Bélico'],
  ['Sara Socas','Sweet Pain'],['Sweet Pain','Stuart'],['Valles-T','El Menor'],['El Menor','Lokillo'],['Teorema','Aczino'],['El Menor','Gazir'],['Dyse','Exe'],['Aczino','Jack Andrenalina'],
  ['Sara Socas','Rapder'],['Dtoke','Skone'],['Mecha','Papo'],['Mecha','Nacho'],['Navas','El Menor'],['Skone','Chuty'],['Mowlihawk','Navas'],['Mowlihawk','Alek'],['Mowlihawk','Nocre'],['KG','Chang'],
  ['KG','Navas'],['Dominic','RC'],['Fat N','Puppy'],['Carpediem','Valles-T'],['Force','Segrelles'],['Skone','Rapder'],['Rife','Abel'],['Papo','Kodigo'],['Exe','HDR'],
  ['Dybbuk','CTZ'],['Cacha','Mecha'],['Dybbuk','Stuart'],['Mecha','Sophia'],['Bnet','Valles-T'],['Nekroos','Jaze']];
// 15 variantes del evento de rivalidad: [kicker, título, texto]  ({A}/{B} = los dos, {W} ganador, {L} perdedor, {C} competición)
export var RIVAL_VARS=[
  ['⚔️ Rivalidad','{A} vs {B}: el pique sigue vivo','La rivalidad entre los dos ha incendiado las redes tras la batalla en {C}: todo el mundo quiere verla.'],
  ['🔥 Redes','{W} se lleva el duelo contra {L}','Los fans de {L} no lo aceptan y los de {W} no paran de compartir los mejores momentos. La batalla no deja de sumar.'],
  ['🎤 Barras','La barra que todo el mundo comenta','{W} le soltó a {L} una barra personal que ya circula en todos los clips. Nadie habla de otra cosa.'],
  ['🗳️ Encuestas','¿Quién ganó de verdad?','La comunidad está dividida a partes iguales sobre {A} vs {B}. Las encuestas en X están 50/50 y cada voto trae a más gente a ver la batalla.'],
  ['🎬 Reacciones','Los streamers reaccionan a {A} vs {B}','Medio mundo del freestyle ha hecho directo reaccionando a la batalla. Las visitas se disparan.'],
  ['📼 Historia','Otro capítulo de una rivalidad histórica','{A} y {B} suman un enfrentamiento más y la gente ya hace recopilatorios de todos sus cruces.'],
  ['😤 Tensión','No se dieron la mano','Al terminar {A} vs {B} ninguno quiso saludar al otro. El vídeo del momento corre por todas partes.'],
  ['📱 Stories','{L} responde en redes','{L} ha subido una story contestando a {W} tras la batalla. La comunidad vuelve a ver la batalla para entender el contexto.'],
  ['🎵 Tiraeras','Amenaza de tiraera','{L} insinúa que va a sacar un tema contra {W}. La batalla original se convierte en tendencia.'],
  ['⚖️ Jueces','Polémica con los jueces','La afición de {L} se queja de las votaciones contra {W}. El debate sobre los jueces le da a la batalla un empujón de visitas.'],
  ['🎙️ Entrevista','{W}: "Con {L} siempre es especial"','En la entrevista post-batalla {W} reconoció que contra {L} se motiva más que contra nadie. La frase se ha hecho viral.'],
  ['🔁 Revancha','La gente pide la revancha','Tras {A} vs {B}, el hashtag pidiendo otra batalla entre los dos es tendencia. Todos vuelven a ver la última.'],
  ['💬 Memes','{A} vs {B} ya es un meme','Las caras, los gestos y las réplicas de la batalla están por todas partes en forma de meme.'],
  ['🕵️ Polémica','"{W} ganó con preparadas"','Parte del público está convencido de que {W} llevaba rimas preparadas contra {L}. Las acusaciones y los vídeos analizando cada ronda disparan las visitas.'],
  ['🏟️ Localismo','Ha estallado la polémica: el público favoreció a {W}','{W} jugaba en casa en {C} y le ganó a {L}. Muchos dicen que el público lo empujó a la victoria y las redes arden.'],
];
export var RIVAL_DEFER=false;
export var SPK_BH=0;   // hype extra de batalla que da el speaker   // en jornadas de liga el +15% llega al día siguiente como evento
export function rivalFill(t, ev){ const w=ev.w||ev.a, l=w===ev.a?ev.b:ev.a; const C=ev.comp==='fms'?'el '+INTL.name:(ev.j!=null?`la J${ev.j+1} de ${ldef(ev.key).name}`:ldef(ev.key).name);
  return t.replace(/\{A\}/g,fname(ev.a)).replace(/\{B\}/g,fname(ev.b)).replace(/\{W\}/g,fname(w)).replace(/\{L\}/g,fname(l)).replace(/\{C\}/g,C); }
export function isRival(a, b){ const A=fby(a), B=fby(b); if(!A||!B) return false; const x=nrm(A.name), y=nrm(B.name); return RIVALS.some(([p,q])=>(nrm(p)===x&&nrm(q)===y)||(nrm(p)===y&&nrm(q)===x)); }
export var VIEW_STAR={'Navas':1.3, 'Jaze':1.3};   // sus batallas dan más visitas que la media
export const MISMATCH_EXEMPT=['Trueno','Wos','TiagoPZK','Azuky','Walls'];
export const LOW_VIEW_EXEMPT=['El Menor','Kaiser','Teorema','Nitro','Metalingüística','Ricto','Aczino','Azuky'];
export const NO_FATIGUE=['El Menor','Teorema'];
export function seasonPairs(s){
  if(s.phase==='done' && PAIR_CACHE[s.number]) return PAIR_CACHE[s.number];
  const set=new Set(); const add=m=>{ if(m&&m.a&&m.b) set.add(pairKey(m.a,m.b)); };
  Object.values(s.leagues||{}).forEach(L=>{ (L.rounds||[]).flat().forEach(m=>{ if(m.result) add(m); }); Object.values(L.exhib||{}).forEach(x=>add(x.m)); });
  const ko=b=>{ if(b){ b.rounds.flat().forEach(add); add(b.third); } };
  if(s.intl) ko(s.intl.bracket); if(s.rb && s.rb.events){ s.rb.events.forEach(e=>ko(e.bracket)); if(s.rb.inter) ko(s.rb.inter.bracket); }
  if(s.phase==='done') PAIR_CACHE[s.number]=set; return set;
}
export function pairFatigue(a, b){
  if(!state.seasons || !state.seasons.length) return 1; if(NO_FATIGUE.includes(fname(a)) || NO_FATIGUE.includes(fname(b))) return 1; const k=pairKey(a,b); let n=1;   // la temporada actual cuenta
  for(let i=state.seasons.length-2;i>=0;i--){ if(seasonPairs(state.seasons[i]).has(k)) n++; else break; }
  return n>=3 ? Math.max(0.3, 1-0.1*(n-2)) : 1;
}
export function battleViews(m, mult){
  const A=fby(m.a), B=fby(m.b); if(!A||!B) return 0;
  const score=0.55*(A.fama+B.fama)/2 + 0.30*Math.min(200, hypeOf(m.a)+hypeOf(m.b)+SPK_BH)/2 + 0.15*(A.nivel+B.nivel)/2;
  const lvl=(A.nivel+B.nivel)/2; const lvlF=clamp(0.5+(lvl-64)/36, 0.5, 1.1);   // batallas de nivel bajo: algo menos de visitas
  let v=1000*Math.pow(10, clamp((score-25)/70,0,1.25)*3.4) * Math.exp(gauss()*0.35) * (mult||1) * lvlF;
  if(m.result && m.result.tiebreak) v*=1.15;
  [A,B].forEach(F=>{ const vm=STYLES[styleOf(F)].views; if(vm) v*=vm; });
  if(m.result && isUpset(fby(m.result.winner), fby(m.result.loser))) v*=1.25;
  [A,B].forEach(F=>{ if(VIEW_STAR[F.name]) v*=VIEW_STAR[F.name]; });
  { const hi=Math.max(A.fama,B.fama), diff=Math.abs(A.fama-B.fama);   // famoso contra alguien con poca fama: menos visitas
    if(hi>=78 && diff>=15 && !(MISMATCH_EXEMPT.includes(A.name)||MISMATCH_EXEMPT.includes(B.name))) v*=1-Math.min(0.35,(diff-15)*0.012); }
  [A,B].forEach(F=>{ if((F.country==='Chile' || F.country==='México') && !LOW_VIEW_EXEMPT.includes(F.name)) v*=0.85; });
  v*=pairFatigue(m.a, m.b);
  if(!RIVAL_DEFER && isRival(m.a, m.b)) v*=1.15;
  return Math.max(1000, Math.round(v));
}
export function fmtViews(n){ if(n>=1e6) return (n/1e6).toLocaleString('es-ES',{maximumFractionDigits:1})+' M'; if(n>=1e3) return Math.round(n/1e3).toLocaleString('es-ES')+' K'; return String(n); }
export function noBackToBack(ord, round){   // mantiene el orden por hype en lo posible, pero nadie batalla dos veces seguidas
  const n=ord.length, used=new Array(n).fill(false), out=[]; let steps=0;
  const clash=(x,y)=>{ const a=round[x[0]], b=round[y[0]]; return a.a===b.a||a.a===b.b||a.b===b.a||a.b===b.b; };
  const dfs=()=>{ if(out.length===n) return true; if(steps++>20000) return false;
    for(let i=0;i<n;i++){ if(used[i]) continue; if(out.length && clash(out[out.length-1], ord[i])) continue;
      used[i]=true; out.push(ord[i]); if(dfs()) return true; out.pop(); used[i]=false; }
    return false; };
  return dfs() ? out : ord;
}
// TiagoPZK vs X: normalmente 3-8M de visitas; muy de vez en cuando se dispara hasta 25M
export function tiagoViews(){ return Math.round(Math.random()<0.88 ? 3e6+Math.random()*5e6 : 8e6+Math.pow(Math.random(),2)*17e6); }
// orden de las batallas: de menos a más nivel sumado de los dos competidores; si empatan, de menos a más hype. El segundo valor (hype) es el que se muestra con el 🔥
export function jornadaOrder(round){ const lv=m=>m.tiago ? 1e6 : ((fby(m.a)||{}).nivel||0)+((fby(m.b)||{}).nivel||0);
  return round.map((m,i)=>[i, m.tiago ? 200 : hypeOf(m.a)+hypeOf(m.b), lv(m)]).sort((x,y)=>x[2]-y[2] || x[1]-y[1]).map(x=>[x[0],x[1]]); }
// otros módulos no pueden reasignar estas variables directamente
export function ponerSpkBh(valor){ SPK_BH=valor; return valor; }
export function ponerRivalDefer(valor){ RIVAL_DEFER=valor; return valor; }
export function ponerViewRate(valor){ VIEW_RATE=valor; return valor; }
export function ponerTicketMult(valor){ TICKET_MULT=valor; return valor; }
