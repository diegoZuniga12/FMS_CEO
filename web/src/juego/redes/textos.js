import { poActiveP, poList } from '../competiciones/ascenso.js'
import { INTL, LEAGUES, LOGOS, isWS, ldef, nrm, photoOf } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { clamp, pick, rint } from '../datos/generador-freestylers.js'
import { EXTRA_IMG } from '../datos/imagenes.js'
import { STREAMERS } from '../datos/streamers.js'
import { TW_SNUB } from '../datos/textos/comentarios.js'
import { TWI } from '../datos/textos/enfrentamientos.js'
import {
  FLAG_ISO, GZ_CREW, PATRON_TX, RQ_CREW, TWD, TWG, TW_COLOR, TW_GO, TW_LUCK, TW_NEWS,
  TW_OFFICIAL,
} from '../datos/textos/line-up.js'
import { TWITTEROS } from '../datos/textos/twiteros.js'
import { TW_CHOUT } from '../eventos/gallinero.js'
import { isBanned } from '../eventos/unicos.js'
import { activo, fby, fname, state } from '../nucleo/estado.js'
import { luEverIn, luStreak } from './line-up.js'
import { isRival } from '../simulacion/batallas-fms.js'
import { rbIntChampId } from '../simulacion/estadisticas.js'
import { shuffle } from '../simulacion/ligas.js'
import { signedLeagueOf } from '../simulacion/pretemporada.js'
import { addHype, addLog, avgFama, intlQualifiers, styleVariety } from '../simulacion/simulacion.js'
import { TW_TRF } from '../simulacion/traspasos.js'
import { TW_JD, jdTw } from '../staff/internacional.js'
import { jdBy, jdCountry, jdFs, jdList } from '../staff/jurados.js'

/* ---- habla de cada país: los tuiteros escriben con sus palabras ---- */
export function twDia(c){ if(!c) return 'neu'; if(c==='España') return 'es'; if(c==='Argentina'||c==='Uruguay') return 'ar'; if(c==='México'||c==='EEUU') return 'mx';
  if(c==='Chile') return 'cl'; if(c==='Perú'||c==='Ecuador'||c==='Bolivia') return 'pe'; if(c==='Colombia') return 'co'; return 'car'; }
// cuentas oficiales de cada liga (despiden a quien se va a otra FMS)
export function leagueAcc(k){ const d=ldef(k); return {handle:k, name:d.name, country:(d.countries&&d.countries[0])||null, verified:true, img:LOGOS[k]||null}; }
export function twColor(c){ if(!c) return '#ffffff'; if(TW_COLOR[c]) return TW_COLOR[c]; const car=LEAGUES.find(l=>l.key==='fms_caribe'); return car && car.countries.includes(c) ? '#00A8A2' : '#9a9aa6'; }
export function flagOf(c){ const iso=FLAG_ISO[c]; if(!iso) return '🌎'; return String.fromCodePoint(...[...iso].map(ch=>0x1F1E6+ch.charCodeAt(0)-65)); }
export function leagueFlag(k){ if(k===INTL.key || isWS(k)) return '🌎'; if(k==='fms_caribe') return '🌴'; const d=ldef(k); return flagOf(d.countries[0]); }
export function twHandle(name){ return nrm(name).replace(/\u200b/g,'_').replace(/[^a-z0-9_]/g,''); }   // los homónimos oficiales (Barto de Chile…) tienen su propia cuenta
export function twAcc(t){ return {...t, img: t.img==='@quesada' ? (STREAMERS.quesada && STREAMERS.quesada.photo) : (t.img ? (EXTRA_IMG[t.img]||t.img) : null)}; }
export function luPrevLeague(s, id, k){ const o=state.seasons[state.seasons.length-2]; if(!o) return null;
  if(isWS(k) || k===INTL.key) return null; const k2=(o.activeKeys||[]).find(x=>x!==k && !isWS(x) && o.leagues[x] && (o.leagues[x].competitors||[]).includes(id)); return k2? {k:k2, mates:o.leagues[k2].competitors.filter(x=>x!==id)} : null; }
export function luSeasonsOut(id){   // temporadas seguidas fuera de cualquier FMS antes de la actual (null si nunca estuvo)
  const S=state.seasons; for(let i=S.length-2;i>=0;i--){ const o=S[i]; if((o.activeKeys||[]).some(k=>o.leagues[k] && (o.leagues[k].competitors||[]).includes(id))) return S.length-2-i; } return null; }
export function luGenerate(s, k){
  const isI=k===INTL.key; const L=isI? s.intl : s.leagues[k]; const ids=isI? intlQualifiers(s).ids.slice() : L.competitors.slice(); const liga=ldef(k).name;
  const order=shuffle(ids).sort((a,b)=>fby(a).fama-fby(b).fama);   // de menos a más famoso: el bombazo al final
  const at=id=>order.indexOf(id); const END=order.length;
  const real=TWITTEROS.filter(t=>!t.special).map(twAcc);
  const accs=shuffle(real); const inLU={}; ids.forEach(id=>inLU[nrm(fname(id))]=id);
  const lc = (isI || isWS(k)) ? null : ldef(k).countries;
  const isLocal=a=> !lc || (a.country && lc.includes(a.country));
  const tw=[]; const add=(acc, text, sent, a, extra)=>{ tw.push(Object.assign({h:acc.handle, n:acc.name, c:acc.country||null, v:!!acc.verified, img:acc.img||null, text, sent, at:a, likes:Math.round(Math.pow(Math.random(),2)*4000)+rint(3,60), rts:rint(0,400), cm:rint(0,90)}, extra||{})); return tw[tw.length-1]; };
  const asComp=id=>{ const f=fby(id); return {handle:twHandle(f.name), name:f.name, country:f.country, verified:true, img:photoOf(f)}; };
  const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,x)=>o[x]!=null?o[x]:m);
  const usedT=new Set(); const pk=list=>{ const f=list.filter(x=>!usedT.has(x)); const t=pick(f.length?f:list); usedT.add(t); return t; };
  const D=(a,cat)=>{ const d=TWD[twDia(a.country)]||TWD.neu; return pk(d[cat]||TWD.neu[cat]); };
  const G=(a,cat)=>pk(TWG[twDia(a&&a.country)==='es'?'es':'la'][cat]);
  const fans={}; real.forEach(a=>(a.fav||[]).forEach(n=>{ const id=inLU[nrm(n)]; if(id) fans[id]=(fans[id]||0)+1; }));
  const cap=id=>{ const n=fans[id]||0; return n>=10?5:(n>=7?4:(n>=4?3:(n>=2?2:1))); };
  const per={}; const used=new Set();
  const back=new Set(state.seasons.length>1 ? ids.filter(id=>{ const o=luSeasonsOut(id); return o!=null && o>2; }) : []);
  // 1) tuiteros: sobre todo su liga; en otras, si entran sus favoritos o los que no les gustan
  const personal=[], otras=[];
  accs.forEach(a=>{
    const fv=(a.fav||[]).map(n=>inLU[nrm(n)]).filter(Boolean), ht=(a.hate||[]).map(n=>inLU[nrm(n)]).filter(Boolean);
    const local=isLocal(a), neutral=!a.country; const opts=[];
    if(!fv.length && !ht.length){ if(!local && Math.random()<(neutral?0.07:0.05)) otras.push(a); return; }
    fv.forEach(id=>{ if(back.has(id)) opts.push({cat:'ret', id, sent:2, w:5}); else opts.push({cat: local||neutral ? 'fav' : 'favF', id, sent:1, w:1}); });
    ht.forEach(id=>{ const f=fby(id);
      if(local && lc && !lc.includes(f.country)){ const alt=(a.fav||[]).filter(n=>!inLU[nrm(n)] && state.freestylers.some(x=>nrm(x.name)===nrm(n))); if(alt.length){ opts.push({cat:'swap', id, alt:pick(alt), sent:-1, w:2}); return; } }
      opts.push({cat: local||neutral ? 'hate' : 'hateF', id, sent:-1, w:1.7}); });
    const p = opts.some(o=>o.cat==='ret') ? 1 : (local ? 1 : (neutral ? 0.6 : 0.45)); if(Math.random()>p) return;
    const ok=opts.filter(o=>(per[o.id]||0)<cap(o.id) || o.cat==='ret'); if(!ok.length) return;
    let r=Math.random()*ok.reduce((x,o)=>x+o.w,0), o=ok[0]; for(const c of ok){ r-=c.w; if(r<=0){ o=c; break; } }
    per[o.id]=(per[o.id]||0)+1; personal.push({a, o});
  });
  const rets=personal.filter(x=>x.o.cat==='ret').slice(0,4), rest=shuffle(personal.filter(x=>x.o.cat!=='ret')).sort((x,y)=>isLocal(y.a)-isLocal(x.a)).slice(0,12);
  [...rets, ...rest].forEach(({a,o})=>{ used.add(a.handle); add(a, fill(D(a,o.cat),{n:fname(o.id), liga, f:o.alt}), o.sent, at(o.id), {fid:o.id}); });
  const free=(pref)=>{ const pool=accs.filter(x=>!used.has(x.handle)); const loc=pool.filter(isLocal); const a=(pref!==false && loc.length && Math.random()<0.8 ? pick(loc) : pick(pool.length?pool:accs)); used.add(a.handle); return a; };
  // extranjeros sin favoritos en el cartel: a veces también opinan
  shuffle(otras).filter(a=>!used.has(a.handle)).slice(0,2).forEach(a=>{ used.add(a.handle); add(a, fill(D(a,'otra'),{liga}), 0, END); });
  // vuelve tras más de 2 temporadas fuera y nadie es fan: alegría y algo de indiferencia
  back.forEach(id=>{ if(tw.some(t=>t.fid===id)) return; { const a=free(); add(a, fill(D(a,'retN'),{n:fname(id),liga}), 1, at(id), {fid:id}); } if(Math.random()<0.6){ const a=free(); add(a, fill(D(a,'retL'),{n:fname(id),liga}), 0, at(id)); } });
  // ¿dónde está mi favorito? (favoritos de su país que no están en su liga nacional)
  if(lc){ let nm=0; const signedNow=new Set(s.activeKeys.flatMap(x=>(s.leagues[x]&&s.leagues[x].competitors)||[]));
    accs.filter(a=>isLocal(a) && !used.has(a.handle)).forEach(a=>{ if(nm>=3) return;
      const miss=(a.fav||[]).map(n=>state.freestylers.find(z=>nrm(z.name)===nrm(n))).filter(z=>z && lc.includes(z.country) && !inLU[nrm(z.name)] && !signedNow.has(z.id));
      if(!miss.length || Math.random()>0.45) return; const f=pick(miss); const ht=(a.hate||[]).map(n=>inLU[nrm(n)]).filter(Boolean);
      used.add(a.handle); nm++;
      if(ht.length && Math.random()<0.6){ const id=pick(ht); add(a, fill(D(a,'missVs'),{n:fname(id), f:f.name, liga}), -1, at(id)); }
      else add(a, fill(D(a,'miss'),{f:f.name, liga}), -1, END); }); }
  // Internacional: polémica con los locales que no gustan
  if(isI && s.intl.sede){ let ni=0; const sd=s.intl.sede;
    accs.filter(a=>!used.has(a.handle)).forEach(a=>{ if(ni>=3) return; const loc=(a.hate||[]).map(n=>inLU[nrm(n)]).filter(id=>id && fby(id).country===sd);
      if(!loc.length || Math.random()>0.7) return; const id=pick(loc); used.add(a.handle); ni++;
      add(a, fill(pk(TWI[twDia(a.country)==='es'?'es':'la'].luLocal),{n:fname(id), sede:sd}), -1, at(id), {fid:id}); }); }
  // 2) Rodrigo Quesada
  const sv=styleVariety(ids);
  { const Q=TWITTEROS.find(t=>t.special==='quesada');
    if(Q){ const q=twAcc(Q); const crew=ids.filter(id=>RQ_CREW.some(n=>nrm(n)===nrm(fname(id))));
      // como mucho un tuit suyo por evento: uno al azar entre los posibles
      const opts=crew.map(id=>()=>add(q, fill(pk(PATRON_TX.quesadaLU),{n:fname(id),liga}), 1, at(id), {fid:id}));
      if(sv.n>=6 && !sv.rep.length) opts.push(()=>add(q, fill(pick(['Esto es un cartel variado 🔥','Variedad de estilos en {liga}. Así sí 🔥','Hay de todo en este line up. Me gusta 🔥🔥']),{liga}), 1, END));
      if(opts.length) pick(opts)(); } }
  // Gazir anima a los suyos
  { const gz=state.freestylers.find(f=>f.name==='Gazir'); if(gz){ const ga={handle:'gazir', name:'Gazir', country:gz.country, verified:true, img:photoOf(gz)};
      ids.filter(id=>GZ_CREW.some(n=>nrm(n)===nrm(fname(id)))).forEach(id=>add(ga, fill(pk(PATRON_TX.gazirLU),{h:twHandle(fname(id)), liga}), 1, at(id), {fid:id})); } }
  // 3) competidores: 2-3 tuits (bienvenidas a fichajes de otra liga o "voy a por todo")
  if(!isI){ let budget=rint(2,3);
    const moved=shuffle(ids.map(id=>({id, p:luPrevLeague(s,id,k)})).filter(x=>x.p));
    moved.slice(0,2).forEach(mv=>{ const f=fby(mv.id); const pk=mv.p.k, prev=ldef(pk).name; const acc=leagueAcc(pk); const es=twDia(acc.country)==='es';
      const o=state.seasons[state.seasons.length-2]; const champ=o && o.leagues[pk] && (o.leagues[pk].finalStandings||[])[0]===mv.id;
      add(acc, fill(pick(TW_OFFICIAL[(es?'es':'la')+(champ?'C':'')]),{liga, prev, n:f.name, h:twHandle(f.name)}), champ?1:0, at(mv.id)); });
    if(moved.length){ const mv=moved[0]; const f=fby(mv.id); const prev=ldef(mv.p.k).name;
      const mates=shuffle(mv.p.mates.filter(x=>fby(x) && !isRival(x,mv.id))).map(x=>({id:x, nw:false}));
      const now=shuffle(ids.filter(x=>x!==mv.id && !isRival(x,mv.id))).map(x=>({id:x, nw:true}));
      const senders=[]; while(senders.length<budget && (mates.length||now.length)){ const useNow = !mates.length || (now.length && !senders.some(x=>x.nw) && Math.random()<0.4); senders.push(useNow?now.shift():mates.shift()); }
      senders.forEach(x=>{ const vi = x.nw ? rint(6,9) : rint(0,5); const set=TW_LUCK[twDia(fby(x.id).country)==='es'?'es':'la']; add(asComp(x.id), fill(set[vi],{liga, prev, n:f.name, h:twHandle(f.name)}), 0, at(mv.id)); });
      budget=0; }
    shuffle(ids).slice(0,budget).forEach(id=>{ const f=fby(id); add(asComp(id), fill(pk(TW_GO[twDia(f.country)]||TW_GO.neu),{liga}), 0, at(id)); }); }
  // World Series: liga de superestrellas, se quejan si entra alguien con poca fama
  if(isWS(k)) shuffle(ids.filter(id=>fby(id).fama<76)).slice(0,2).forEach(id=>{ const a=free(false); add(a, fill(G(a,'wsLow'),{n:fname(id),liga}), -1, at(id), {fid:id}); });
  // 4) temas generales: los comenta gente de la liga
  if(sv.rep.length) sv.rep.forEach(st=>{ const a=free(); add(a, fill(G(a,'styleRep'),{c:sv.counts[st],st,liga}), -2, END); });
  else if(sv.n>=6){ const sts=shuffle(Object.keys(sv.counts)); const a=free(); add(a, fill(G(a,'styleOk'),{st1:sts[0],st2:sts[1],st3:sts[2],liga}), 1, END); }
  else if(sv.max>=3){ const st=Object.keys(sv.counts).find(x=>sv.counts[x]===sv.max); const a=free(); add(a, fill(G(a,'styleMid'),{st,liga}), 0, END); }
  const reps=ids.map(id=>({id, k:luStreak(s,k,id)+1})).filter(x=>x.k>=3).sort((a,b)=>b.k-a.k);
  reps.slice(0,3).forEach(x=>{ const a=free(); add(a, fill(G(a,'rep'),{n:fname(x.id),k:x.k,liga}), -1, at(x.id)); });
  const lastYear=ids.filter(id=>luStreak(s,k,id)>=1).length;
  if(lastYear>=6){ const a=free(); add(a, fill(G(a,'same'),{c:lastYear,liga}), -2, END); }
  const nuevos=state.seasons.length>1 ? ids.filter(id=>!luEverIn(s,id)) : [];
  shuffle(nuevos).slice(0,2).forEach(id=>{ const a=free(); add(a, fill(G(a,'nuevo'),{n:fname(id),liga}), 1, at(id)); });
  const af=avgFama(ids);
  { const big=order.slice().reverse().filter(id=>fby(id).fama>=86 && !tw.some(t=>t.fid===id)); if(big.length){ const id=big[0]; const a=free(); add(a, fill(G(a,'bomb'),{n:fname(id),liga}), 1, at(id), {fid:id}); } }
  const quiet=shuffle(order.filter(id=>!tw.some(t=>t.fid===id)));
  while(tw.length<12 && quiet.length){ const id=quiet.shift(); if(fby(id).fama>=80) continue; const a=free(); add(a, fill(G(a,'meh'),{n:fname(id),liga}), 0, at(id)); }
  if(af>=78){ const a=free(); add(a, fill(G(a,'top'),{liga}), 2, END); } else if(af<58){ const a=free(); add(a, fill(G(a,'low'),{liga}), -1, END); }
  // competidores que están de jurado: sus fans querrían verlos competir, sus haters lo celebran
  { let nj=0; const jl=jdList(s,k).map(jdBy).filter(j=>j && jdFs(j) && !j.quiet);
    jl.forEach(j=>{ accs.filter(a=>!used.has(a.handle)).forEach(a=>{ if(nj>=3) return; const fv=(a.fav||[]).some(n=>nrm(n)===nrm(j.name)), ht=(a.hate||[]).some(n=>nrm(n)===nrm(j.name)); if(!fv && !ht) return;
      if(!isLocal(a) && Math.random()<0.5) return; used.add(a.handle); nj++; add(a, fill(jdTw(fv?'favJ':'hateJ',a.country),{n:j.name, liga}), fv?-1:1, END); }); }); }
  if(isI){ const cnt={}; jdList(s,INTL.key).forEach(n=>{ const j=jdBy(n); if(j){ const c=jdCountry(j); cnt[c]=(cnt[c]||0)+1; } });
    Object.entries(cnt).filter(([c,n])=>n>2).forEach(([c,n])=>{ const pool=accs.filter(a=>!used.has(a.handle) && a.country && a.country!==c); shuffle(pool).slice(0,rint(2,3)).forEach(a=>{ used.add(a.handle); add(a, fill(pick(TW_JD.intl[twDia(a.country)==='es'?'es':'la']),{k:n, c}), -2, END); }); }); }
  // no renovados: el competidor se queja al final del line up, sus fans protestan y sus haters lo celebran
  if(!isI) (s.uq||[]).filter(x=>x.type==='snub' && x.key===k && fby(x.fid)).forEach(x=>{ const f=fby(x.fid); const o={n:f.name, pos:x.pos, prev:ldef(x.prev).name, liga};
    const Tq=(set,c)=>{ const d=twDia(c); return pk(TW_SNUB[set][d]||TW_SNUB[set].neu); };
    add(asComp(x.fid), fill(Tq('comp',f.country),o), -1, END, {fid:x.fid});
    const isF=a=>(a.fav||[]).some(n=>nrm(n)===nrm(f.name)), isH=a=>(a.hate||[]).some(n=>nrm(n)===nrm(f.name));
    accs.filter(a=>isF(a) && !used.has(a.handle)).slice(0,3).forEach(a=>{ used.add(a.handle); add(a, fill(Tq('fan',a.country),o), -1, END); });
    accs.filter(a=>isH(a) && !used.has(a.handle)).slice(0,2).forEach(a=>{ used.add(a.handle); add(a, fill(Tq('hater',a.country),o), 1, END); }); });
  // traspasos del año pasado: alegría si sigue el que la rompió, quejas si repite el que fracasó
  if(!isI && !isWS(k)){ ids.forEach(id=>{ const f=fby(id); const t=f && f.trf && f.trf[k]; if(!t || !t.res || t.y!==s.year-1) return;
      const o={n:f.name, liga}; const T=(a,cat)=>pk(TW_TRF[twDia(a.country)==='es'?'es':'la'][cat]);
      const isF=a=>(a.fav||[]).some(n=>nrm(n)===nrm(f.name)), isH=a=>(a.hate||[]).some(n=>nrm(n)===nrm(f.name));
      if(t.res>0){ accs.filter(a=>isF(a) && !used.has(a.handle)).slice(0,3).forEach(a=>{ used.add(a.handle); add(a, fill(T(a,'luGoodFan'),o), 2, at(id), {fid:id}); });
        for(let q=0;q<rint(1,2);q++){ const a=free(); add(a, fill(T(a,'luGood'),o), 1, at(id), {fid:id}); } }
      else { accs.filter(a=>isH(a) && !used.has(a.handle)).slice(0,4).forEach(a=>{ used.add(a.handle); add(a, fill(T(a,'luBadHate'),o), -2, at(id), {fid:id}); });
        for(let q=0;q<rint(2,4);q++){ const a=free(); add(a, fill(T(a,'luBad'),o), -1, at(id), {fid:id}); } } }); }
  // te dejas fuera al campeón de la Red Bull Internacional o al campeón de la temporada pasada: hate (sobre todo de sus fans)
  if(!isI && !isWS(k)){ const prevS=state.seasons[state.seasons.length-2]; const out=[];
    const rbc=rbIntChampId(); if(rbc && activo(rbc) && lc && lc.includes(fHome(fby(rbc))) && !ids.includes(rbc) && !signedLeagueOf(s,rbc) && !(s.refused||[]).includes(rbc) && !isBanned(fby(rbc))) out.push({id:rbc, kind:'rb'});
    const lc0=prevS && prevS.leagues && prevS.leagues[k] && (prevS.leagues[k].finalStandings||[])[0]; if(lc0 && activo(lc0) && !ids.includes(lc0) && !signedLeagueOf(s,lc0) && !(s.refused||[]).includes(lc0) && !isBanned(fby(lc0)) && !out.some(x=>x.id===lc0)) out.push({id:lc0, kind:'liga'});
    out.forEach(x=>{ const f=fby(x.id); const o={n:f.name, liga}; const T=(a,cat)=>pk(TW_CHOUT[twDia(a.country)==='es'?'es':'la'][cat]); const isF=a=>(a.fav||[]).some(n=>nrm(n)===nrm(f.name));
      accs.filter(a=>isF(a) && !used.has(a.handle)).slice(0,4).forEach(a=>{ used.add(a.handle); add(a, fill(T(a, x.kind==='rb'?'rbFan':'ligaFan'),o), -2, END); });
      for(let q=0;q<rint(2,3);q++){ const a=free(); add(a, fill(T(a, x.kind==='rb'?'rb':'liga'),o), -1, END); } }); }
  // 5) cuenta de noticias con el cartel completo (McNoticias o Info Freestyle, nunca las dos)
  { const nw=TW_NEWS[Math.random()<0.5?0:1]; const acc={...nw, img:EXTRA_IMG[nw.img]||null}; const lf=leagueFlag(k); const dname=liga.toUpperCase();
    const local=id=> !isI && !isWS(k) && ldef(k).countries.includes(fHome(fby(id)));
    const tag=nrm(liga.replace(/^FMS\s*/i,'')).replace(/[^a-z0-9]/g,'');
    let text;
    if(nw.special==='mcn') text=`🚨 ${dname} ${s.year} ${lf} 🚨\n\n${shuffle(ids).map(id=>`${flagOf(fby(id).country)} ${fname(id).toUpperCase()}`).join('\n')}\n\n#fms${tag}${isI?'':' #fmsinternacional'}`;
    else { const T2=x=>x.charAt(0).toUpperCase()+x.slice(1); text=`¡Temporada ${s.year} - ${liga} ${lf}!\n\n${shuffle(ids).map(id=>`- ${nrm(fname(id)).toUpperCase()}${local(id)?'':' '+flagOf(fby(id).country)}`).join('\n')}\n\n#FMS${T2(tag)} ${lf}`; }
    add(acc, text, 0, END+1, {news:true}); }
  // Vida o muerte: el puesto del play off sale como "?" y la gente opina
  if(!isI) poList(L).filter(poActiveP).forEach(P=>{ const A=P.a, B=P.b; const at=order.indexOf(A); const lk=(acc,id)=>(acc.fav||[]).some(n=>nrm(n)===nrm(fname(id))), ht=(acc,id)=>(acc.hate||[]).some(n=>nrm(n)===nrm(fname(id)));
    const PO={fav:['Ojalá gane {x} el Vida o muerte. Lo quiero ver toda la temporada','Vamos {x}, que ese puesto es tuyo','{x} tiene que ganar el play off sí o sí','Todo mi apoyo a {x} en el Vida o muerte contra {o}'],
      hate:['Que pierda {x} el Vida o muerte, por favor','{x} no merece ese puesto. Que gane {o}','Si gana {x} el play off me borro la liga','Ojalá {o} mande a casa a {x}'],
      gen:['{a} vs {b} por un puesto en {liga}. Vida o muerte 🔥','El ? del line up se decide en la J1: {a} o {b}','Vida o muerte {a} vs {b}. Esto va a estar caliente']};
    let n=0; shuffle(accs).forEach(acc=>{ if(n>=4) return; for(const [x,o] of [[A,B],[B,A]]){ if(lk(acc,x)){ add(acc, fill(pk(PO.fav),{x:fname(x),o:fname(o)}), 1, at); n++; return; } if(ht(acc,x)){ add(acc, fill(pk(PO.hate),{x:fname(x),o:fname(o)}), -1, at); n++; return; } } });
    const g=pick(accs); add(g, fill(pk(PO.gen),{a:fname(A),b:fname(B),liga}), 1, at); });
  tw.sort((a,b)=>a.at-b.at || Math.random()-0.5);   // después del Vida o muerte: Info Freestyle/McNoticias siempre el último
  // efecto: hype de la liga y de los mencionados
  const S=tw.reduce((a,t)=>a+t.sent,0); const delta=clamp(Math.round(S*1.5),-12,12);
  if(!isI) L.hype=clamp(L.hype+delta,5,100);
  tw.forEach(t=>{ if(t.fid) addHype(t.fid, t.sent>0?1.5:-1.5); });
  reps.forEach(x=>addHype(x.id,-1));
  L.lu={order, tweets:tw, delta, shown:false};
  addLog(s, s.day, `📣 Revelación del line up de ${liga}: ${delta>0?'la comunidad lo celebra':(delta<0?'la comunidad se queja':'opiniones divididas')} (${isI?(delta>=0?'+':'')+delta+'% de visitas':(delta>=0?'+':'')+delta+' de hype'}).`, delta>0?'good':(delta<0?'bad':''));
}
export function twImgFor(t){ if(t.img) return t.img;
  const a=TWITTEROS.find(x=>x.handle===t.h); if(a) return twAcc(a).img; const n=TW_NEWS.find(x=>x.handle===t.h); if(n) return EXTRA_IMG[n.img]||null;
  if(LOGOS[t.h]) return LOGOS[t.h]; const f=state.freestylers.find(x=>twHandle(x.name)===t.h); return f ? photoOf(f) : null; }
