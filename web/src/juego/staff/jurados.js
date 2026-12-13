import { INTL, LEAGUES, isWS, ldef, natKeys, nrm, photoOf } from '../datos/constantes.js'
import { styleOf } from '../datos/estilos.js'
import { EXTRA_IMG } from '../datos/imagenes.js'
import { STREAMERS } from '../datos/streamers.js'
import { cur, fby, state } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { pantalla } from '../nucleo/puente.js'
import { addLog } from '../simulacion/simulacion.js'
import { competesAnywhere, isSpeakerId } from './hosts.js'

/* =========================================================================
   JURADOS: 5 por liga (obligatorio, también World Series e Internacional).
   Favorecen un poco a sus compatriotas y a los estilos que les gustan. Los de fuera cuestan 100 € más (viajes).
   Un jurado solo puede estar en una liga nacional (en la WS se repiten) y si es competidor no puede competir.
========================================================================= */
export var JUDGES=[
  {name:'Asier', country:'España', cost:0, likes:['Flow','Showman']},
  {name:'Soen', cost:300, likes:['Ingenio','Punchline']},
  {name:'Rodrigo Quesada', country:'España', cost:12000, likes:['Métrico','Disonante'], fx:'stream', v:0.05, txt:'+5% de probabilidad de que los streamers hablen bien de la jornada'},
  {name:'Estrimo', cost:300, likes:['Ingenio','Showman']},
  {name:'Navas', cost:100, likes:['Showman','Disonante'], favStyle:'Disonante', hateStyle:'Ingenio', txt:'Siempre vota a favor de Disonante y siempre vota en contra de Ingenio'},
  {name:'Piezas', cost:500, likes:['Flow','Punchline']},
  {name:'Blon', cost:1000, likes:['Ingenio','Coherencia']},
  {name:'Kapo013', country:'España', cost:1000, likes:['Flow','Showman']},
  {name:'Invert', cost:800, likes:['Showman','Punchline'], favCountry:'España', txt:'Siempre vota al español cuando se enfrenta a un extranjero'},
  {name:'Arkano', cost:3000, likes:['Disonante','Showman']},
  {name:'MC Men', cost:600, likes:['Showman','Coherencia']},
  {name:'Sawi Elekipo', cost:600, likes:['Flow','Métrico']},
  {name:'Skone', cost:5000, likes:['Punchline','Coherencia']},
  {name:'Yagami', country:'España', cost:1200, likes:['Poético','Coherencia']},
  {name:'Khan', cost:1500, likes:['Poético','Flow']},
  {name:'Tanquecrack', cost:500, likes:['Poético','Showman']},
  {name:'Saioa', country:'España', cost:800, likes:['Poético','Punchline']},
  {name:'Nacho SRK', cost:800, likes:['Métrico','Coherencia']},
  {name:'Perxitaa', country:'España', cost:10000, likes:['Punchline','Coherencia'], fx:'views', v:0.05, txt:'+5% de visitas en las jornadas'},
  {name:'Trueno', cost:10000, likes:['Flow','Showman'], fx:'views', v:0.05, txt:'+5% de visitas en las jornadas'},
  {name:'Mecha', cost:2500, likes:['Ingenio','Punchline']},
  {name:'Juancin', country:'Argentina', cost:1000, likes:['Coherencia','Ingenio'], reverse:true, txt:'Vota al revés'},
  {name:'Tata', cost:1500, likes:['Teatral','Poético']},
  {name:'Maxi', country:'Argentina', cost:300, likes:['Ingenio','Showman']},
  {name:'Klan', cost:1000, likes:['Showman','Disonante']},
  {name:'Larrix', cost:2500, likes:['Coherencia','Teatral'], fav:'Mecha', txt:'Siempre vota a favor de Mecha'},
  {name:'CTZ', cost:1000, likes:['Métrico','Poético']},
  {name:'Dtoke', cost:5000, likes:['Showman','Punchline'], fx:'refuse', v:0.05, txt:'Un 5% menos de probabilidad de que los freestylers rechacen estar en la FMS'},
  {name:'Infranich', country:'Argentina', cost:700, likes:['Coherencia','Punchline']},
  {name:'Brillante', country:'Argentina', cost:700, likes:['Coherencia','Poético']},
  {name:'Abel', cost:1600, likes:['Métrico','Disonante']},
  {name:'Frescolate', cost:600, likes:['Flow','Showman']},
  {name:'HDR', cost:3000, likes:['Showman','Punchline'], fx:'hdr', v:3, txt:'Antes de la J1, los competidores con menos de 80 de nivel suben +3'},
  {name:'Naista', cost:500, likes:['Punchline','Ingenio'], fav:'Mecha', txt:'Siempre vota a favor de Mecha'},
  {name:'Aczino', cost:5000, likes:['Punchline','Showman'], fx:'aczino', v:5, txt:'+5 de nivel para los mexicanos que se enfrenten a un extranjero en la liga'},
  {name:'Jony Beltrán', cost:2000, likes:['Showman','Teatral']},
  {name:'RC', cost:1500, likes:['Flow','Métrico']},
  {name:'Tess La', cost:600, likes:['Showman','Punchline'], fav:'Jony Beltrán', txt:'Siempre vota a favor de Jony Beltrán'},
  {name:'Fat Tony', cost:500, likes:['Punchline','Ingenio']},
  {name:'DangerAK', cost:600, likes:['Ingenio','Coherencia']},
  {name:'Garza', cost:500, likes:['Flow','Ingenio']},
  {name:'Zticma', cost:800, likes:['Flow','Teatral']},
  {name:'Gino', cost:1000, likes:['Coherencia','Punchline']},
  {name:'Diego MC', cost:700, likes:['Ingenio','Poético']},
  {name:'Stick', cost:1000, likes:['Ingenio','Punchline']},
  {name:'Kian', cost:1500, likes:['Ingenio','Métrico']},
  {name:'Fox', cost:500, likes:['Punchline','Showman']},
  {name:'Strike', cost:900, likes:['Flow','Punchline']},
  {name:'Teorema', cost:3000, likes:['Disonante','Métrico']},
  {name:'Ricto', cost:2000, likes:['Métrico','Ingenio']},
  {name:'Inefable', country:'Chile', cost:1000, likes:['Punchline','Métrico']},
  {name:'Gavyria', cost:1000, likes:['Showman','Flow']},
  {name:'Tinta Tintero', country:'Colombia', cost:2500, likes:['Ingenio','Punchline'], quiet:true, txt:'La comunidad nunca se queja de él'},
  {name:'Mr. Ego', cost:2500, likes:['Showman','Punchline'], quiet:true, txt:'La comunidad nunca se queja de él'},
  {name:'Onirico', country:'Chile', cost:500, likes:['Showman','Métrico']},
  {name:'Acertijo', cost:700, likes:['Punchline','Ingenio']},
  {name:'Lebni', country:'EEUU', cost:1000, likes:['Showman','Punchline'], random:true, txt:'No entiende bien el español, así que vota aleatoriamente'},
  {name:'Reyeh', country:'Chile', cost:600, likes:['Flow','Ingenio']},
  {name:'JNO', cost:700, likes:['Showman','Flow']},
  {name:'Zareck', country:'Perú', cost:700, likes:['Punchline','Flow']},
  {name:'Klibre', cost:700, likes:['Punchline','Ingenio']},
  {name:'Ginola', country:'Perú', cost:800, likes:['Ingenio','Flow']},
  {name:'Quezada', country:'México', cost:1000, likes:['Ingenio','Showman']},
];
export var JD_QUESADA_NO=['Piezas','Tess La'];
export function jdBy(n){ return JUDGES.find(x=>x.name===n); }
export function jdFs(j){ return state.freestylers.find(f=>nrm(f.name)===nrm(j.name)) || null; }
export function jdCountry(j){ if(j.country) return j.country; const f=jdFs(j); return f ? f.country : 'España'; }
export function jdImg(j){ if(j.photo) return j.photo; const f=jdFs(j); if(f) return photoOf(f); if(j.name==='Rodrigo Quesada') return (STREAMERS.quesada&&STREAMERS.quesada.photo)||null; if(j.name==='Yagami') return (STREAMERS.yagami&&STREAMERS.yagami.photo)||EXTRA_IMG.yagami||null; const k='jd_'+j.name.toLowerCase().replace(/[^a-z0-9]/g,''); return (typeof EXTRA_IMG!=='undefined' && EXTRA_IMG[k]) || null; }
export function jdLocal(j, key){ if(key===INTL.key || isWS(key)) return true; const def=ldef(key); if(!def || !def.countries) return true; const c=jdCountry(j);
  if(def.countries.includes(c)) return true; if(key==='fms_caribe') return !LEAGUES.some(l=>l.countries.includes(c)); return false; }
export function jdCost(j, key){ return j.cost + (jdLocal(j,key) ? 0 : 100); }
export function jdList(s, key){ if(!s) return []; if(key===INTL.key) return (s.intl && s.intl.judges) || []; const L=s.leagues && s.leagues[key]; if(!L) return []; if(!L.judges) L.judges=[]; return L.judges; }
export function jdVal(key, fx){ const s=cur(); let v=0; jdList(s,key).forEach(n=>{ const j=jdBy(n); if(j && j.fx===fx) v+=j.v; }); return v; }
export function judgeKeyOf(s, name){ const n=nrm(name||''); const has=k=>jdList(s,k).some(x=>nrm(x)===n); return natKeys(s).find(has) || (s.activeKeys.find(k=>isWS(k) && has(k))) || null; }   // sin distinguir mayúsculas ni tildes
export function isJudgeId(s, id){ const f=fby(id); return !!(f && JUDGES.some(j=>nrm(j.name)===nrm(f.name) && judgeKeyOf(s, j.name))); }
export function jdConflict(list, name){
  if(name==='Rodrigo Quesada'){ const x=list.find(n=>JD_QUESADA_NO.includes(n)); return x ? `${x} se niega a compartir mesa con Quesada` : null; }
  if(JD_QUESADA_NO.includes(name) && list.includes('Rodrigo Quesada')) return 'Se niega a compartir mesa con Quesada';
  return null; }
export function jdBusy(s, key, j){ const f=jdFs(j);
  if(f && competesAnywhere(s,f.id)) return 'Compite en un line up';
  if(f && isSpeakerId(s,f.id)) return 'Es host de una liga';
  const c=jdConflict(jdList(s,key), j.name); if(c) return c;
  if(isWS(key)) return null;
  const o=natKeys(s).find(k=>k!==key && jdList(s,k).includes(j.name)); return o ? 'Jurado de '+ldef(o).short : null; }
export function prevJudges(key){ const o=state.seasons[state.seasons.length-2]; const L=o && o.leagues && o.leagues[key]; return (L && L.judges) ? L.judges.slice() : []; }
export function repeatJudges(key){
  const s=cur(); if(s.phase!=='pre') return; const prev=prevJudges(key); if(!prev.length) return;
  const L=s.leagues[key]; const list=jdList(s,key); if(!L.jdCosts) L.jdCosts={};
  // quita los actuales que no estaban el año pasado para dejar sitio
  list.slice().forEach(n=>{ if(!prev.includes(n)){ const c=L.jdCosts[n]||0; state.company.money+=c; s.fin.salaries-=c; list.splice(list.indexOf(n),1); delete L.jdCosts[n]; } });
  const fail=[];
  prev.forEach(n=>{ if(list.includes(n)) return; const j=jdBy(n); if(!j){ fail.push(n+' (ya no existe)'); return; }
    const busy=jdBusy(s,key,j); if(busy){ fail.push(`${n} (${busy.charAt(0).toLowerCase()+busy.slice(1)})`); return; }
    const c=jdCost(j,key); if(state.company.money<c){ fail.push(`${n} (no te llega el dinero)`); return; }
    if(list.length>=5) return; list.push(n); L.jdCosts[n]=c; state.company.money-=c; s.fin.salaries+=c; });
  pantalla.toast(fail.length ? `Jurado repetido. No han podido repetir: ${fail.join(', ')}.` : 'Jurado de la temporada pasada repetido.');
  pantalla.render();
}
export function setJudge(key, name){
  const s=cur(); if(s.phase!=='pre') return; const L=s.leagues[key]; const list=jdList(s,key); if(!L.jdCosts) L.jdCosts={};
  const i=list.indexOf(name);
  if(i>=0){ const c=L.jdCosts[name]||0; state.company.money+=c; s.fin.salaries-=c; list.splice(i,1); delete L.jdCosts[name]; pantalla.render(); return; }
  const j=jdBy(name); if(!j) return;
  const busy=jdBusy(s,key,j); if(busy){ pantalla.toast(`${name}: ${busy.charAt(0).toLowerCase()+busy.slice(1)}.`); return; }
  if(list.length>=5){ pantalla.toast('Ya tienes los 5 jurados. Quita uno primero.'); return; }
  const c=jdCost(j,key); if(state.company.money<c){ pantalla.toast(`No te llega: ${name} cobra ${money(c)}.`); return; }
  list.push(name); L.jdCosts[name]=c; state.company.money-=c; s.fin.salaries+=c; pantalla.render();
}
export function jdRefund(s, L){ (L.judges||[]).forEach(n=>{ const c=(L.jdCosts||{})[n]||0; state.company.money+=c; s.fin.salaries-=c; }); L.judges=[]; L.jdCosts={}; }
export function jdLikesTxt(j){ return j.likes.join(' · '); }
// sesgo de un jurado hacia un competidor (en la escala 1-10 por ronda)
export function jdBias(j, F){ if(!j || !F) return 0; let b=0; if(jdCountry(j)===F.country) b+=0.22; if(j.likes.includes(styleOf(F))) b+=0.18;
  if(j.fav && nrm(j.fav)===nrm(F.name)) b+=1.6; return b; }
export function jdBiasKO(j, F){ if(j && j.random) return (Math.random()-0.5)*2.4; let b=jdBias(j,F); if(j && j.favCountry && F && F.country===j.favCountry) b+=1.2; if(j && F && j.favStyle && styleOf(F)===j.favStyle) b+=1.2; if(j && F && j.hateStyle && styleOf(F)===j.hateStyle) b-=1.2; return b; }
// Aczino de jurado: +5 de nivel a los mexicanos contra extranjeros en esa liga
export function jdLvBattle(key, F, O){ if(!key || !F || !O) return 0; let v=0; if(jdVal(key,'aczino') && F.country==='México' && O.country!=='México') v+=5; return v; }
// HDR de jurado: antes de la J1 los de menos de 80 suben +3
export function jdSeasonStart(s){ s.activeKeys.forEach(k=>{ if(jdVal(k,'hdr')){ const L=s.leagues[k]; L.competitors.forEach(id=>{ const f=fby(id); if(f && f.nivel<80) f.nivel=Math.min(99,f.nivel+3); }); addLog(s, 0, `⚖️ HDR en el jurado de ${ldef(k).name}: los competidores con menos de 80 de nivel suben +3.`, 'good'); } }); }
/* ---- jurado del Internacional: 15 días antes, 5 de los jurados de tus ligas ---- */
export function intlJdCands(s){ return [...new Set(s.activeKeys.flatMap(k=>jdList(s,k)))].map(jdBy).filter(Boolean); }
// propuesta automática: los mejores, como mucho 2 por país (si no llega, completa con el resto)
export function jdAutoList(s){ const c=intlJdCands(s).sort((a,b)=>b.cost-a.cost); const out=[], cnt={};
  c.forEach(j=>{ const k=jdCountry(j); if(out.length<5 && (cnt[k]||0)<2 && !jdConflict(out,j.name)){ out.push(j.name); cnt[k]=(cnt[k]||0)+1; } });
  c.forEach(j=>{ if(out.length<5 && !out.includes(j.name) && !jdConflict(out,j.name)) out.push(j.name); }); return out; }
export function intlJdAuto(s){ const out=jdAutoList(s); s.intl.judges=out; s.intl.jdDone=true; }
