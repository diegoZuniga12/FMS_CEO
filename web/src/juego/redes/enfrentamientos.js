import { poActiveP, poList } from '../competiciones/ascenso.js'
import { INTL, isWS, ldef, nrm, photoOf } from '../datos/constantes.js'
import { clamp, pick, rint } from '../datos/generador-freestylers.js'
import { EXTRA_IMG } from '../datos/imagenes.js'
import { CH_COUNTRY, TWC_COMP, TWR, TWR_DIA } from '../datos/textos/campeon.js'
import { TW_HATEGEN, TW_RELHB } from '../datos/textos/comentarios.js'
import {
  NAVAS_TW, PV_ADJ, TWDS, TWI, TWP_BASE, TWP_COMP, TWP_DIA, TWR_FOR, TWT,
} from '../datos/textos/enfrentamientos.js'
import { GZ_CREW, PATRON_TX, RQ_CREW, RQ_TRUE, TW_NEWS } from '../datos/textos/line-up.js'
import { TWITTEROS } from '../datos/textos/twiteros.js'
import { fby, fname, state } from '../nucleo/estado.js'
import { champWord, isWoman, torrethTweet } from './campeon.js'
import { flagOf, leagueAcc, leagueFlag, twAcc, twDia, twHandle } from './textos.js'
import { isRival, seasonPairs } from '../simulacion/batallas-fms.js'
import { pairKey } from '../simulacion/enfrentamientos.js'
import { computeStandings, isWSF, nJ, shuffle } from '../simulacion/ligas.js'
import { venueEnsure } from '../simulacion/sedes.js'
import { addLog, hypeOf } from '../simulacion/simulacion.js'
import { TW_TRF, trfRes } from '../simulacion/traspasos.js'
import { jdTw } from '../staff/internacional.js'
import { jdBy, jdList } from '../staff/jurados.js'

export function pairStreak(a,b){ const k=pairKey(a,b); let n=1; for(let i=state.seasons.length-2;i>=0;i--){ if(seasonPairs(state.seasons[i]).has(k)) n++; else break; } return n; }
export function icGenerate(s){
  const I=s.intl; const id=I.champion; if(!id || !I.bracket) return; const f=fby(id); const fem=isWoman(id); const sd=I.sede||''; const local=f.country===sd;
  let n=0; state.seasons.forEach(o=>{ if(o.intl && o.intl.champion===id) n++; }); const cw=champWord(n, fem);
  const real=TWITTEROS.filter(t=>!t.special).map(twAcc); const accs=shuffle(real);
  const usedT=new Set(); const pk=list=>{ const f2=list.filter(x=>!usedT.has(x)); const t=pick(f2.length?f2:list); usedT.add(t); return t; };
  const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,x)=>o[x]!=null?o[x]:m); const T=a=>TWI[twDia(a&&a.country)==='es'?'es':'la'];
  const o={n:fname(id), sede:sd, cw};
  const tw=[]; const add=(acc, text, sent)=>tw.push({h:acc.handle, n:acc.name, c:acc.country||null, v:!!acc.verified, img:null, text, sent, at:0, likes:Math.round(Math.pow(Math.random(),2)*8000)+rint(20,150), rts:rint(10,900), cm:rint(10,200)});
  const like=a=>(a.fav||[]).some(x=>nrm(x)===nrm(f.name)), dis=a=>(a.hate||[]).some(x=>nrm(x)===nrm(f.name)); const used=new Set();
  add(leagueAcc(INTL.key), fill(pick(['🏆 {n}, campeón de la FMS Internacional {y}','Tenemos campeón del mundo: {n} 🏆','{n} se corona en {sede}. ¡Campeón de la FMS Internacional {y}! 🏆']),{...o, y:s.year}), 1);
  accs.filter(like).slice(0,4).forEach(a=>{ used.add(a.handle); add(a, fill(pk(T(a).fan),o), 1); });
  accs.filter(a=>dis(a)).slice(0, local?3:1).forEach(a=>{ used.add(a.handle); add(a, fill(pk(local ? T(a).champLocalHate : T(a).hateSoft),o), local?-1:0); });
  accs.filter(a=>!used.has(a.handle) && !dis(a)).slice(0,rint(2,3)).forEach(a=>{ used.add(a.handle); add(a, fill(pk(T(a).neu),o), 1); });
  const fin=I.bracket.rounds[I.bracket.rounds.length-1][0]; const opp=fin ? (fin.a===id?fin.b:fin.a) : I.runnerUp;
  if(opp && !isRival(opp,id)){ const of=fby(opp); add({handle:twHandle(of.name), name:of.name, country:of.country, verified:true, img:null}, fill(pick(TWC_COMP[twDia(of.country)==='es'?'es':'la']),{h:twHandle(f.name)}), 1); }
  const sf=flagOf(sd), cf=flagOf(f.country); const nw=TW_NEWS[Math.random()<0.5?0:1]; const acc={...nw, img:null}; let text;
  if(nw.special==='mcn') text=`${cf} ${f.name.toUpperCase()} - ${cw.toUpperCase()} FMS INTERNACIONAL ${s.year} 🌎\n\n${f.name} vence a ${fname(opp)} en la final y gana la FMS Internacional ${s.year} en ${sd} ${sf}!!!${n>1?` (${n}º título)`:''}`;
  else text=`¡${fem?'La CAMPEONA':'El CAMPEÓN'} de la FMS INTERNACIONAL 🌎! 🏆\n\n${nrm(f.name).toUpperCase()} ${cf} se convirtió en ${fem?'la':'el'} ${cw} de la FMS Internacional ${s.year} tras vencer a ${fname(opp)} en la final disputada en ${sd} ${sf}. 🔥\n\n#FMSInternacional 🏆`;
  torrethTweet(add, INTL.key);
  add(acc, text, 0);
  I.champTw={id, cw, titles:n, streak:0, tweets:tw, shown:false};
}
export function pvGenerate(s, k, j){
  venueEnsure(s.leagues[k], j);
  const L=s.leagues[k]; const liga=ldef(k).name; const round=L.rounds[j]||[];
  const items=[];
  [L.exhib&&L.exhib[j], L.fexhib&&L.fexhib[j]].forEach(x=>{ if(x && x.a && x.b) items.push({a:x.a, b:x.b, ex:true}); });
  // Vida o muerte (J1): va primero; en el resto de cruces el que se juega el puesto sale como "Ganador del V/M"
  const poP = (j===0) ? poList(L).filter(poActiveP) : []; const poA=new Set(poP.map(P=>P.a));
  round.slice().sort((x,y)=>(hypeOf(x.a)+hypeOf(x.b||x.a))-(hypeOf(y.a)+hypeOf(y.b||y.a))).forEach(m=>{ if(!m.a || !m.b) return; const isPo=poP.some(P=>m.ep && m.a===P.a && m.b===P.b);
    if(isPo) return; items.push({a:m.a, b:m.b, ep:!!m.ep, vmA:poA.has(m.a), vmB:poA.has(m.b)}); });
  poP.slice().reverse().forEach(P=>items.unshift({a:P.a, b:P.b, po:true}));
  const real=TWITTEROS.filter(t=>!t.special).map(twAcc); const accs=shuffle(real);
  const lc = isWS(k) ? null : ldef(k).countries; const isLocal=a=> !lc || (a.country && lc.includes(a.country));
  const usedT=new Set(); const pk=list=>{ const f=list.filter(x=>!usedT.has(x)); const t=pick(f.length?f:list); usedT.add(t); return t; };
  const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,x)=>o[x]!=null?o[x]:m);
  const P=(a,cat)=>{ const d=twDia(a&&a.country); let list=((TWP_DIA[d]||{})[cat]||[]).concat(d==='es'?TWP_BASE[cat]:TWP_BASE[cat].map(t=>t.replace('Aquí hay','Acá hay')));
    if(d!=='es') list=list.filter(t=>!/¡Preparad|Cambiad|aquí estaré/.test(t)); return pk(list); };
  const tw=[]; const add=(acc, text, sent, at)=>{ tw.push({h:acc.handle, n:acc.name, c:acc.country||null, v:!!acc.verified, img:acc.img||null, text, sent, at, likes:Math.round(Math.pow(Math.random(),2)*3000)+rint(3,60), rts:rint(0,300), cm:rint(0,70)}); };
  const used=new Set(); const free=()=>{ const pool=accs.filter(x=>!used.has(x.handle)); const loc=pool.filter(isLocal); const a=(loc.length && Math.random()<0.8 ? pick(loc) : pick(pool.length?pool:accs)); used.add(a.handle); return a; };
  const like=(a,id)=>(a.fav||[]).some(n=>nrm(n)===nrm(fname(id))), dis=(a,id)=>(a.hate||[]).some(n=>nrm(n)===nrm(fname(id)));
  const isVm=it=>!!(it.vmA||it.vmB);
  items.forEach((it,i)=>{ const A=fname(it.a), B=fname(it.b); let nb=0; const lovers=new Set();
    if(isVm(it)){ const o=fname(it.vmA?it.b:it.a); const g=['{o} espera rival: le toca el ganador del Vida o muerte','Al ganador del Vida o muerte le toca {o} en la J1. Vaya estreno','{o} contra el que salga vivo del Vida o muerte 👀'];
      if(Math.random()<0.7){ const a=free(); add(a, fill(pk(g),{o}), 1, i); } return; }   // el que se juega el puesto aún no se sabe: no se le nombra
    accs.forEach(a=>{ if(nb>=4) return; const la=like(a,it.a), lb=like(a,it.b), da=dis(a,it.a), db=dis(a,it.b); if(!(la||lb||da||db)) return;
      const hate=(da||db) && !(la||lb); const p=(isLocal(a)?0.7:(a.country?0.2:0.35))*(hate?1.45:1); if(nb>=3 && !hate) return; if(Math.random()>p) return;   // es Twitter: el hate sale más
      let cat, sent, o={a:A,b:B};
      if(la&&lb){ cat='both'; sent=1; lovers.add(a.handle); }
      else if(da&&db){ cat='hateBoth'; sent=-1; }
      else if((la&&db)||(lb&&da)){ cat='vs'; sent=0; if(lb){ o={a:B,b:A}; } }
      else if(la||lb){ cat='fav'; sent=1; if(lb) o={a:B,b:A}; }
      else return;
      used.add(a.handle); add(a, fill(P(a,cat),o), sent, i); nb++; });
    if(it.po){ const g=['{a} vs {b} por un puesto en {liga}. Vida o muerte 🔥','Abre la J1 el Vida o muerte: {a} o {b}. Uno se queda fuera','Vida o muerte {a} vs {b}. Esto va a estar caliente','Que empiece ya el Vida o muerte entre {a} y {b} 🔥']; const a=free(); add(a, fill(pk(g),{a:A,b:B,liga}), 1, i); }
    const st=it.ex? 0 : pairStreak(it.a,it.b);
    if(st>=3){ const a=accs.find(x=>!used.has(x.handle) && isLocal(x) && !lovers.has(x.handle) && !(like(x,it.a)&&like(x,it.b))) || free(); used.add(a.handle); add(a, fill(P(a,'rep'),{a:A,b:B,k:st}), -1, i); }
    if(isRival(it.a,it.b)){ const a=free(); add(a, fill(P(a,'rival'),{a:A,b:B}), 1, i); }
    else if(it.ex){ const fx=accs.filter(a=>!used.has(a.handle) && (like(a,it.a)||like(a,it.b)||dis(a,it.a)||dis(a,it.b)));
      if(fx.length && Math.random()<0.8){ const a=fx[0]; used.add(a.handle); const la=like(a,it.a), lb=like(a,it.b);
        if(la&&lb) add(a, fill(P(a,'exBoth'),{a:A,b:B}), 1, i); else if(la||lb) add(a, fill(P(a,'exFav'),la?{a:A,b:B}:{a:B,b:A}), 1, i); else add(a, fill(P(a,'exHate'),dis(a,it.a)?{a:A,b:B}:{a:B,b:A}), -1, i); }
      const a=free(); add(a, fill(P(a,'ex'),{a:A,b:B}), 1, i); }
    if(it.ep && isWSF(k)){ const x=it.b, X=fname(x); const inWS=new Set(L.competitors);
      const fan=accs.find(a=>!used.has(a.handle) && like(a,x)), hater=accs.find(a=>!used.has(a.handle) && dis(a,x));
      if(fan){ used.add(fan.handle); add(fan, fill(P(fan,'epYes'),{a:A,x:X,liga}), 1, i); }
      if(hater){ used.add(hater.handle); add(hater, fill(P(hater,'epNo'),{a:A,x:X,liga}), -1, i);
        const h2=accs.find(a=>!used.has(a.handle) && dis(a,x)); if(h2 && Math.random()<0.6){ used.add(h2.handle); add(h2, fill(P(h2,'epNo'),{a:A,x:X,liga}), -1, i); } }
      else if(!fan && fby(x).fama<72 && Math.random()<0.5){ const a=free(); add(a, fill(P(a,'epNo'),{a:A,x:X,liga}), -1, i); }
      const alt=shuffle(accs.filter(a=>!used.has(a.handle) && !like(a,x))).map(a=>({a, f:(a.fav||[]).map(n=>state.freestylers.find(z=>nrm(z.name)===nrm(n))).find(z=>z && z.id!==x && !inWS.has(z.id) && z.fama>=75)})).find(o=>o.f);
      if(alt && Math.random()<0.7){ used.add(alt.a.handle); add(alt.a, fill(P(alt.a,'epAlt'),{a:A,x:X,f:alt.f.name,liga}), -1, i); }
      if(!fan && !hater && !alt){ const a=free(); add(a, fill(P(a, fby(x).fama>=80?'epYes':'epNo'),{a:A,x:X,liga}), fby(x).fama>=80?1:-1, i); } }
    else if(!nb && Math.random()<0.35){ const a=free(); add(a, fill(P(a,'gen'),{a:A,b:B}), 0, i); }
    if(!it.ex && Math.random()<0.22){ const a=free(); const L2=TW_HATEGEN[twDia(a.country)==='es'?'es':'la']; add(a, fill(pk(L2),{a:A,b:B,liga}), -1, i); }   // hate random, como en Twitter
  });
  // padrinos: Quesada y Gazir, como mucho un tuit cada uno por jornada
  { const Q=TWITTEROS.find(t=>t.special==='quesada'); const q=Q&&twAcc(Q); const gz=state.freestylers.find(f=>f.name==='Gazir');
    const inC=(list,id)=>list.some(n=>nrm(n)===nrm(fname(id)));
    const one=(list, exclude, bothList)=>{ const ix=items.map((it,i)=>({it,i})).filter(x=>!x.it.ex && !x.it.po && !isVm(x.it) && x.it.a!==exclude && x.it.b!==exclude); const bl=bothList||list;
      const both=shuffle(ix.filter(x=>inC(bl,x.it.a)&&inC(bl,x.it.b))); if(both.length) return {...both[0], both:true};
      const single=shuffle(ix.filter(x=>inC(list,x.it.a)||inC(list,x.it.b))); return single.length ? {...single[0], both:false} : null; };
    if(q){ const x=one(RQ_CREW, null, RQ_TRUE); if(x){ if(x.both) add(q, fill(pk(PATRON_TX.quesadaBoth),{a:fname(x.it.a), b:fname(x.it.b)}), 1, x.i);
        else { const me=inC(RQ_CREW,x.it.a)?x.it.a:x.it.b, o=me===x.it.a?x.it.b:x.it.a; add(q, fill(pk(PATRON_TX.quesadaJ),{n:fname(me), o:fname(o)}), 1, x.i); } } }
    if(gz){ const x=one(GZ_CREW, gz.id); if(x && Math.random()<(x.both?0.85:0.45)){ const ga={handle:'gazir', name:'Gazir', country:gz.country, verified:true, img:photoOf(gz)};
        if(x.both) add(ga, fill(pk(PATRON_TX.gazirBoth),{a:twHandle(fname(x.it.a)), b:twHandle(fname(x.it.b))}), 1, x.i);
        else { const me=inC(GZ_CREW,x.it.a)?x.it.a:x.it.b, o=me===x.it.a?x.it.b:x.it.a; add(ga, fill(pk(PATRON_TX.gazirJ),{h:twHandle(fname(me)), o:fname(o)}), 1, x.i); } } } }
  // batalla por el descenso (liga nacional, desde la J4): del 7º al 10º
  if(!isWS(k) && j>=3){ const st=computeStandings(L); const low=new Set(st.slice(6,10).map(r=>r.id));
    items.forEach((it,i)=>{ if(it.ex || !low.has(it.a) || !low.has(it.b)) return; let n=0;
      accs.filter(a=>!used.has(a.handle)).forEach(a=>{ if(n>=2) return; const la=like(a,it.a), lb=like(a,it.b), da=dis(a,it.a), db=dis(a,it.b);
        let cat=null, o=null; if(la!==lb){ cat='relFav'; o = la ? {f:fname(it.a), o:fname(it.b)} : {f:fname(it.b), o:fname(it.a)}; }
        else if(!la && !lb && da!==db){ cat='relAnti'; o = da ? {f:fname(it.b), o:fname(it.a)} : {f:fname(it.a), o:fname(it.b)}; }
        else if(da && db){ cat='relHB'; o={a:fname(it.a), b:fname(it.b)}; }
        if(!cat || (!isLocal(a) && Math.random()<0.6)) return; used.add(a.handle); n++;
        if(cat==='relHB'){ add(a, fill(pk(TW_RELHB[twDia(a.country)]||TW_RELHB.neu), o), -1, i); return; }
        add(a, fill(pk(TWDS[twDia(a.country)==='es'?'es':'la'][cat]), o), cat==='relFav'?1:0, i); });
      if(Math.random()<0.7){ const a=free(); add(a, fill(pk(TWDS[twDia(a.country)==='es'?'es':'la'].rel),{a:fname(it.a), b:fname(it.b)}), 0, i); } }); }
  // a partir de la J4 (J3 en World Series): los fans de los que van de 6º para abajo piden que dejen de robarles
  if(j >= (isWSF(k)?2:3)){ const st=computeStandings(L); const low=st.slice(5).map((r,i)=>({id:r.id, pos:i+6})).filter(x=>accs.some(a=>like(a,x.id)));
    shuffle(low).slice(0,2).forEach(x=>{ const fans=accs.filter(a=>like(a,x.id) && !used.has(a.handle)).sort((p,q)=>(q.country===fby(x.id).country)-(p.country===fby(x.id).country)); fans.slice(0,rint(1,2)).forEach(a=>{ used.add(a.handle); const d=twDia(a.country);
      const f=fby(x.id); const foreign = lc && !lc.includes(f.country) && a.country===f.country && CH_COUNTRY[k];
      const txt = foreign ? pk(TWR_FOR[d==='es'?'es':'la']) : pk((TWR_DIA[d]||[]).concat(TWR[d==='es'?'es':'la']));
      add(a, fill(txt,{n:fname(x.id), pos:x.pos, g:foreign?CH_COUNTRY[k][1]:'', pais:(ldef(k).countries||[''])[0], liga}), -1, Math.max(0,items.findIndex(it=>it.a===x.id||it.b===x.id))); }); }); }
  // traspasos: éxito o fracaso se nota en redes (aunque no sea oficial hasta acabar la temporada)
  if(!isWS(k) && j>=1){ const lk2=(a,id)=>(a.fav||[]).some(n=>nrm(n)===nrm(fname(id))), ht2=(a,id)=>(a.hate||[]).some(n=>nrm(n)===nrm(fname(id)));
    const pais=(ldef(k).countries||[''])[0], gent=(CH_COUNTRY[k]||['',''])[1];
    shuffle(items.map((it,i)=>({it,i})).filter(x=>!x.it.ex)).flatMap(x=>[x.it.a,x.it.b].map(id=>({id, i:x.i, r:trfRes(fby(id),k,s.year)}))).filter(x=>x.r).slice(0,2).forEach(x=>{ if(Math.random()>0.75) return;
      const o={n:fname(x.id), liga, pais, g:gent}; const T=(a,cat)=>pk(TW_TRF[twDia(a.country)==='es'?'es':'la'][cat]);
      if(x.r>0){ const fan=accs.find(a=>!used.has(a.handle) && lk2(a,x.id)); if(fan){ used.add(fan.handle); add(fan, fill(T(fan,'goodFan'),o), 1, x.i); }
        const a=free(); add(a, fill(T(a,'good'),o), 1, x.i); }
      else { const h=accs.find(a=>!used.has(a.handle) && ht2(a,x.id)); if(h){ used.add(h.handle); add(h, fill(T(h,'badHate'),o), -1, x.i); }
        for(let q=0;q<rint(1,2);q++){ const a=free(); add(a, fill(T(a,'bad'),o), -1, x.i); }
        const f=fby(x.id); const fan=accs.find(a=>!used.has(a.handle) && lk2(a,x.id) && a.country===f.country && CH_COUNTRY[k]);
        if(fan && Math.random()<0.6){ used.add(fan.handle); const d=twDia(fan.country); add(fan, fill(pk(TWR_FOR[d==='es'?'es':'la']),{n:f.name, g:gent, pais, liga}), -1, x.i); } } }); }
  // pelea por el título (top 3 entre sí desde la J3) y campeón ya decidido al final
  { const st=computeStandings(L); const left=nJ(k)-j; const decided = j>0 && st.length>1 && (st[0].pts-st[1].pts) > 3*left;
    if(decided && j >= nJ(k)-2){ for(let q=0;q<rint(1,2);q++){ const a=free(); add(a, fill(pk(TWT[twDia(a.country)==='es'?'es':'la'].decided),{n:fname(st[0].id), liga}), -1, items.length); } }
    else if(j>=2){ const top=new Set(st.slice(0,3).map(r=>r.id)); const last=j===nJ(k)-1;
      items.forEach((it,i)=>{ if(it.ex || !top.has(it.a) || !top.has(it.b)) return; for(let q=0;q<rint(1,2);q++){ const a=free(); add(a, fill(pk(TWT[twDia(a.country)==='es'?'es':'la'][last?'titleLast':'title']),{a:fname(it.a), b:fname(it.b), liga}), 1, i); } }); } }
  // la comunidad carga contra un jurado (nunca en la J1)
  if(j>=1 && Math.random()<0.35){ const jl=jdList(s,k).map(jdBy).filter(x=>x && !x.quiet); if(jl.length){ const jj=pick(jl); const a=free(); add(a, fill(jdTw('bad',a.country),{n:jj.name}), -1, items.length); } }
  // Navas prepara el beef con su rival de la jornada (no siempre)
  const nv=state.freestylers.find(f=>f.name==='Navas');
  if(nv){ const ix=items.findIndex(it=>!it.ex && !it.po && !isVm(it) && (it.a===nv.id || it.b===nv.id));
    if(ix>=0 && Math.random()<0.65){ const it=items[ix]; const o=fby(it.a===nv.id?it.b:it.a); const own=NAVAS_TW[o.name];
      add({handle:twHandle(nv.name), name:nv.name, country:nv.country, verified:true, img:photoOf(nv)}, fill(pick(own||NAVAS_TW._),{h:twHandle(o.name)}), 0, ix); } }
  // uno o dos competidores calientan su batalla (nunca entre rivales con mala sangre; Navas va por su cuenta)
  shuffle(items.filter(it=>!it.ex && !it.po && !isVm(it) && !isRival(it.a,it.b) && !(nv && (it.a===nv.id || it.b===nv.id)))).slice(0,rint(1,2)).forEach(it=>{ const me=Math.random()<0.5?it.a:it.b, other=me===it.a?it.b:it.a; const f=fby(me);
    add({handle:twHandle(f.name), name:f.name, country:f.country, verified:true, img:photoOf(f)}, fill(pick(TWP_COMP[twDia(f.country)]||TWP_COMP.neu),{a:fname(me), b:fname(other), h:twHandle(fname(other))}), 0, items.findIndex(x=>x===it)); });
  // resumen oficial: Info Freestyle o McNoticias (50/50)
  { const jn=j+1, last=jn===nJ(k), lf=leagueFlag(k); const nat=id=> !isWS(k) && lc.includes(fby(id).country); const order=items.filter(x=>!x.ex).concat(items.filter(x=>x.ex));
    const nw=TW_NEWS[Math.random()<0.5?0:1]; const acc={...nw, img:EXTRA_IMG[nw.img]||null}; let text;
    if(nw.special==='info'){ const adj=isWS(k)?'FMS World Series':(PV_ADJ[k]||liga);
      const intro = jn===1 ? `Arranca la ${adj}: estos son los primeros enfrentamientos de la temporada. 🎤` : (last ? (()=>{ const st=computeStandings(L); return st.length>1 && st[0].pts-st[1].pts>3 ? `Llega la última jornada de la ${adj}, con ${fname(st[0].id)} ya proclamado campeón. 🏆` : `Hoy viviremos la última jornada de la ${adj}, donde conoceremos al campeón del torneo. 🏆`; })() : pick([`Nueva jornada de la ${adj}. Estos son los enfrentamientos:`,`La ${adj} sigue: así quedan los cruces de la jornada ${jn}.`,`Vuelve la ${adj} con una nueva jornada.`]));
      const nm=(id,vm)=>vm?'GANADOR DEL VIDA O MUERTE':nrm(fname(id)).toUpperCase()+(nat(id)?'':' '+flagOf(fby(id).country));
      text=`¡Oficial! - Jornada ${jn} de ${liga} ${lf}\n\n${intro}\n\n${order.map(x=>`- ${nm(x.a,x.vmA)} vs ${nm(x.b,x.vmB)}${x.po?' (Vida o muerte)':(x.ex?'(Exhibición)':(x.ep?' (Extraplayer)':''))}`).join('\n')}`; }
    else text=`${liga.toUpperCase()} - JORNADA ${jn} ${lf}\n\n${order.map(x=>`${x.vmA?'❓ Ganador V/M':flagOf(fby(x.a).country)+' '+fname(x.a)} 🆚 ${x.vmB?'Ganador V/M ❓':fname(x.b)+' '+flagOf(fby(x.b).country)}${x.po?' (Vida o muerte)':''}`).join('\n')}`;
    add(acc, text, 0, items.length+1); }
  tw.sort((a,b)=>a.at-b.at || Math.random()-0.5);
  const S=tw.reduce((a,t)=>a+t.sent,0); const delta=clamp(Math.round(S*0.8),-6,6);
  L.hype=clamp(L.hype+delta,5,100);
  if(!L.pv) L.pv={}; L.pv[j]={items, tweets:tw, delta, shown:false};
  addLog(s, s.day, `📣 Oficiales los cruces de la J${j+1} de ${liga}: ${delta>0?'la comunidad está con ganas':(delta<0?'hay quejas en redes':'opiniones divididas')} (${delta>=0?'+':''}${delta} de hype).`, delta>0?'good':(delta<0?'bad':''));
}
