import { INTL, isWS, ldef, nrm, photoOf } from '../datos/constantes.js'
import { pick, rint } from '../datos/generador-freestylers.js'
import { EXTRA_IMG } from '../datos/imagenes.js'
import { CH_COUNTRY, TWC, TWC_COMP, TWC_DIA, TWC_OFF, WOMEN_FS } from '../datos/textos/campeon.js'
import { GZ_CREW, PATRON_TX, TW_NEWS } from '../datos/textos/line-up.js'
import { TWITTEROS } from '../datos/textos/twiteros.js'
import { TW_CHHATE } from '../eventos/gallinero.js'
import { fby, fname, state } from '../nucleo/estado.js'
import { flagOf, leagueAcc, leagueFlag, twAcc, twDia, twHandle } from './textos.js'
import { isRival } from '../simulacion/batallas-fms.js'
import { shuffle } from '../simulacion/ligas.js'

export function isWoman(id){ const f=fby(id); return !!(f && WOMEN_FS.some(n=>nrm(n)===nrm(f.name))); }
export function champWord(n, fem){ const w=['','campeón','bicampeón','tricampeón','tetracampeón','pentacampeón','hexacampeón','heptacampeón','octacampeón'][n] || `${n} veces campeón`; return fem ? w.replace('campeón','campeona') : w; }
export function leagueTitles(k, id){ let n=0, streak=0, broken=false; for(let i=state.seasons.length-1;i>=0;i--){ const o=state.seasons[i]; const L=o.leagues&&o.leagues[k];
    const won=!!(L && (o.activeKeys||[]).includes(k) && (L.finalStandings||[])[0]===id); if(won) n++; if(!broken){ if(won) streak++; else broken=true; } } return {n, streak}; }
// Torreth Data: en el hilo del campeón, justo antes de la noticia, la lista de campeones de esa FMS
export function torrethTweet(add, k){ const acc=TWITTEROS.find(t=>t.special==='torreth'); if(!acc) return; const cnt={}, last={};
  state.seasons.forEach((o,i)=>{ let id=null; if(k===INTL.key) id=o.intl && o.intlEnabled!==false && o.intl.champion; else { const L=o.leagues && o.leagues[k]; if(L && (o.activeKeys||[]).includes(k) && L.finished) id=(L.finalStandings||[])[0]; }
    if(id && fby(id)){ cnt[id]=(cnt[id]||0)+1; last[id]=i; } });
  const ids=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a] || last[b]-last[a]); if(!ids.length) return;
  const multi = k===INTL.key || isWS(k) || k==='fms_caribe'; const lc=multi ? null : ldef(k).countries;
  const tag='#'+ldef(k).name; const head=`Campeones ${tag}${multi?'':' '+flagOf(lc[0])}`;
  const lines=ids.map(id=>{ const f=fby(id); const fl = multi || !lc.includes(f.country) ? ' '+flagOf(f.country) : ''; return `${f.name}${fl} x${cnt[id]}`; });
  add(twAcc(acc), head+'\n\n'+lines.join('\n'), 0); }
export function chGenerate(s, k){
  const L=s.leagues[k]; const id=L.finalStandings[0]; if(!id) return; const liga=ldef(k).name; const fem=isWoman(id);
  const T=leagueTitles(k,id); const cw=champWord(T.n, fem); const campeon=fem?'campeona':'campeón';
  const real=TWITTEROS.filter(t=>!t.special).map(twAcc); const accs=shuffle(real);
  const lc = isWS(k) ? null : ldef(k).countries; const isLocal=a=> !lc || (a.country && lc.includes(a.country));
  const usedT=new Set(); const pk=list=>{ const f=list.filter(x=>!usedT.has(x)); const t=pick(f.length?f:list); usedT.add(t); return t; };
  const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,x)=>o[x]!=null?o[x]:m);
  const C=(a,cat)=>{ const d=twDia(a&&a.country); return pk(((TWC_DIA[d]||{})[cat]||[]).concat(TWC[d==='es'?'es':'la'][cat])); };
  const o={n:fname(id), liga, cw, CW:cw.toUpperCase(), t:T.n, k:T.streak, y:s.year, campeon};
  const tw=[]; const add=(acc, text, sent)=>tw.push({h:acc.handle, n:acc.name, c:acc.country||null, v:!!acc.verified, img:acc.img||null, text, sent, at:0, likes:Math.round(Math.pow(Math.random(),2)*5000)+rint(10,90), rts:rint(5,600), cm:rint(5,120)});
  const used=new Set(); const like=a=>(a.fav||[]).some(n=>nrm(n)===nrm(fname(id))), dis=a=>(a.hate||[]).some(n=>nrm(n)===nrm(fname(id)));
  const off=leagueAcc(k); add(off, fill(pick(TWC_OFF[twDia(off.country)==='es'?'es':'la']), o), 1);
  accs.filter(like).slice(0,4).forEach(a=>{ used.add(a.handle); add(a, fill(C(a,'fan'),o), 1); });
  const repN = T.n>=3 ? (T.streak>=3 ? 3 : (T.streak>=2 ? 2 : 1)) : 0;
  accs.filter(a=>dis(a) && !used.has(a.handle)).slice(0, T.n>=3?4:3).forEach(a=>{ used.add(a.handle); add(a, fill(C(a, T.n>=3 ? (T.streak>=2?'streak':'rep') : 'hateSoft'),o), T.n>=3?-1:0); });
  accs.filter(a=>!used.has(a.handle) && !like(a) && isLocal(a)).slice(0,repN).forEach(a=>{ used.add(a.handle); add(a, fill(C(a, T.streak>=2 && Math.random()<0.6 ? 'streak':'rep'),o), -1); });
  accs.filter(a=>!used.has(a.handle) && !dis(a) && (isLocal(a) || Math.random()<0.15)).slice(0,rint(2,3)).forEach(a=>{ used.add(a.handle); add(a, fill(C(a,'neu'),o), 1); });
  accs.filter(a=>!used.has(a.handle) && !like(a) && (isLocal(a) || Math.random()<0.3)).slice(0,rint(2,4)).forEach(a=>{ used.add(a.handle); add(a, fill(pk(TW_CHHATE[twDia(a.country)==='es'?'es':'la']),o), -1); });   // es Twitter: también hay hate
  // compañeros de liga felicitan (el subcampeón incluido), nunca un rival
  [L.finalStandings[1], ...shuffle(L.finalStandings.slice(2))].filter(x=>x && !isRival(x,id)).slice(0,rint(1,2)).forEach(x=>{ const f=fby(x);
    add({handle:twHandle(f.name), name:f.name, country:f.country, verified:true, img:photoOf(f)}, fill(pick(TWC_COMP[twDia(f.country)==='es'?'es':'la']),{h:twHandle(fname(id))}), 1); });
  if(GZ_CREW.some(n=>nrm(n)===nrm(fname(id)))){ const gz=state.freestylers.find(f=>f.name==='Gazir'); if(gz && gz.id!==id) add({handle:'gazir', name:'Gazir', country:gz.country, verified:true, img:photoOf(gz)}, fill(pick(PATRON_TX.gazirCH),{h:twHandle(fname(id)), cw, liga}), 1); }
  // última jornada: contra quién jugó
  const lastR=L.rounds[L.rounds.length-1]||[]; const fm=lastR.find(m=>m.a===id||m.b===id); const opp=fm ? (fm.a===id?fm.b:fm.a) : null; const won=fm && fm.result && fm.result.winner===id;
  const intl = !isWS(k) && s.intlEnabled && s.intl && s.intl.sede; const sedeF = intl ? flagOf(s.intl.sede) : '';
  const lf=leagueFlag(k); const nw=TW_NEWS[Math.random()<0.5?0:1]; const acc={...nw, img:EXTRA_IMG[nw.img]||null}; let text;
  const CC=CH_COUNTRY[k]||[isWS(k)?'LA WORLD SERIES':liga.toUpperCase(),'suyos'];
  if(nw.special==='mcn'){
    text=`${lf} ${fname(id).toUpperCase()} - ${cw.toUpperCase()} ${liga.toUpperCase()} ${s.year} ${lf}\n\n${fname(id)} ${opp?(won?`vence a ${fname(opp)} en la jornada final y gana`:`cae ante ${fname(opp)} en la jornada final, pero gana`):'gana'} ${isWS(k)?`la FMS World Series ${s.year}`:`la FMS Nacional de ${ldef(k).countries[0]==='Caribe'?'Caribe':ldef(k).countries[0]} ${s.year}`}!!!${T.n>1?` (${T.n}º título)`:''}${intl?`\n\nEstará en la FMS Internacional ${s.year}, en ${s.intl.sede} ${sedeF}`:''}`;
  } else {
    text=`¡El${fem?'la':''} ${(fem?'CAMPEONA':'CAMPEÓN')} de ${CC[0]} ${lf}! 🏆\n\n${nrm(fname(id)).toUpperCase()} se convirtió en ${fem?'la':'el'} ${cw} de la ${liga} ${lf} ${opp?(won?`tras vencer a ${fname(opp)} en la última jornada.`:`pese a caer ante ${fname(opp)} en la última jornada.`):''} 🔥${intl?`\n\n${fname(id)} estará representando a los ${CC[1]} en la FMS Internacional que se disputará en ${s.intl.sede} ${sedeF}.`:''}\n\n#FMS${nrm(liga.replace(/^FMS\s*/i,'')).replace(/[^a-z0-9]/g,'').replace(/^./,c=>c.toUpperCase())} 🏆`;
    text=text.replace('¡Ella CAMPEONA','¡La CAMPEONA');
  }
  torrethTweet(add, k);
  add(acc, text, 0);
  L.champTw={id, cw, titles:T.n, streak:T.streak, tweets:tw, shown:false};
}
