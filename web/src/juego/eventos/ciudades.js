import { addFama } from '../competiciones/red-bull.js'
import { ldef, nrm } from '../datos/constantes.js'
import { UQ_PERF, uqPush } from './unicos.js'
import { fby, fname, state } from '../nucleo/estado.js'
import { money } from '../nucleo/fechas.js'
import { VIEW_RATE } from '../simulacion/batallas-fms.js'
import { venueName } from '../simulacion/sedes.js'
import { addHype } from '../simulacion/simulacion.js'

/* =========================================================================
   EVENTOS DE CIUDAD: cuando un freestyler compite en una ciudad concreta pasa algo durante la jornada
   y al día siguiente salta la noticia. Para añadir uno, mete un objeto en CITY_EVENTS:
   {fs:'Nombre', city:'Valencia' (nombre de la sede tal y como sale en el mapa), league:'fms_espana' (opcional),
    p:0.5 (probabilidad), kick:'🎉 Redes', title:'{n} revienta {ciudad}', text:'Texto de la noticia ({n}, {ciudad}, {rival}, {liga})',
    nivel:+5 (rinde mejor/peor en esa batalla), views:1.2 (visitas de su batalla), hype:+5, fama:+2, money:+1000, ticket:1.1 (taquilla de la jornada)}
========================================================================= */
export var CITY_EVENTS=[];
export function cityFill(t, ev){ return String(t||'').replace(/\{(\w+)\}/g,(m,x)=>({n:fname(ev.fid), ciudad:ev.city, rival:ev.rival?fname(ev.rival):'', liga:ldef(ev.key).name}[x] ?? m)); }
export function cityEventsRoll(s, L, round){ const city=venueName(L, L.played); if(!city || !CITY_EVENTS.length) return [];
  const out=[]; round.forEach(m=>{ if(!m || m.postponed || !m.b) return; [m.a,m.b].forEach(id=>{ const f=fby(id); if(!f) return;
    CITY_EVENTS.forEach((E,idx)=>{ if(nrm(E.fs)!==nrm(f.name) || nrm(E.city)!==nrm(city) || (E.league && E.league!==L.key)) return; if(Math.random()>=(E.p==null?1:E.p)) return;
      if(E.nivel) UQ_PERF[id]=(UQ_PERF[id]||0)+E.nivel; out.push({idx, id, m, rival: id===m.a?m.b:m.a}); }); }); });
  return out; }
export function cityEventsAfter(s, L, round, d, list){ (list||[]).forEach(x=>{ const E=CITY_EVENTS[x.idx]; const fx=[]; let good=true;
    if(E.views && x.m.views){ const b=x.m.views; x.m.views=Math.round(b*E.views); const inc=Math.round((x.m.views-b)*VIEW_RATE); state.company.money+=inc; s.fin.income+=inc; s.fin.views=(s.fin.views||0)+inc; fx.push(`${E.views>=1?'+':'−'}${Math.round(Math.abs(E.views-1)*100)}% de visitas en su batalla`); if(E.views<1) good=false; }
    if(E.hype){ addHype(x.id, E.hype); fx.push(`${E.hype>0?'+':''}${E.hype} de hype`); if(E.hype<0) good=false; }
    if(E.fama){ addFama(x.id, E.fama); fx.push(`${E.fama>0?'+':''}${E.fama} de fama`); if(E.fama<0) good=false; }
    if(E.money){ state.company.money+=E.money; if(E.money>0) s.fin.income+=E.money; else s.fin.production-=E.money; fx.push(`${E.money>0?'+':'−'}${money(Math.abs(E.money))}`); if(E.money<0) good=false; }
    if(E.ticket && L.lastTicket){ const dif=Math.round(L.lastTicket*(E.ticket-1)); state.company.money+=dif; s.fin.income+=dif; fx.push(`${E.ticket>=1?'+':'−'}${Math.round(Math.abs(E.ticket-1)*100)}% de taquilla`); if(E.ticket<1) good=false; }
    if(E.nivel) fx.unshift(`${E.nivel>0?'Rindió mejor':'Rindió peor'} en su batalla (${E.nivel>0?'+':''}${E.nivel} de nivel)`);
    uqPush(s, {day:d+1, type:'city', key:L.key, fid:x.id, rival:x.rival, city:venueName(L,L.played), idx:x.idx, fx, good}); }); }
