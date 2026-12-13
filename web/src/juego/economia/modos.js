import { LEAGUES } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { contractCost } from './contratos.js'
import { fby, fname, state } from '../nucleo/estado.js'
import { daysInYear } from '../nucleo/fechas.js'
import { isSandbox } from '../nucleo/partida.js'
import { TICKET_MULT, VIEW_RATE, ponerTicketMult, ponerViewRate } from '../simulacion/batallas-fms.js'
import { seasonTopFreestylers } from '../simulacion/estadisticas.js'
import { addLog } from '../simulacion/simulacion.js'
import { DJS } from '../staff/djs.js'
import { SPEAKERS } from '../staff/hosts.js'
import { JUDGES } from '../staff/jurados.js'

// lo mínimo para montar una liga la temporada que viene: los 10 fichajes locales más baratos + host, DJ y 5 jurados más baratos
export function minLineupCost(s){ let best=Infinity;
  const staff=Math.min(...SPEAKERS.filter(x=>!x.fs).map(x=>x.cost||0)) + Math.min(...DJS.map(x=>x.cost||0)) + JUDGES.map(j=>j.cost||0).sort((a,b)=>a-b).slice(0,5).reduce((a,b)=>a+b,0);
  LEAGUES.forEach(l=>{ const k=l.key; const rel=(s.leagues[k]&&s.leagues[k].relegated)||[];
    const c=state.freestylers.filter(f=>l.countries.includes(fHome(f)) && !rel.includes(f.id) && f.ban!==s.year+1).map(f=>contractCost(f,k)).sort((a,b)=>a-b);
    if(c.length>=10) best=Math.min(best, c.slice(0,10).reduce((a,b)=>a+b,0)); });
  return best===Infinity ? 0 : best+staff; }
// Empresario: las ganancias (taquilla, visitas y patrocinios nuevos) son un 10% menores
export function empK(){ return (state.company && (state.company.mode||'empresario')==='empresario') ? 0.9 : 1; }
export function econMode(){ const k=empK(); ponerViewRate(0.006*k); ponerTicketMult(1.8*k); }
// fin de temporada: los 10 freestylers con más visitas piden un 5% más (sin pasar nunca de 70K)
export function salaryRaise(s){ if(isSandbox()) return; try{ const top=seasonTopFreestylers(s,10); top.forEach(t=>{ const f=fby(t.id); if(f) f.salUp=Math.round((f.salUp||1)*1.05*1000)/1000; });
  if(top.length) addLog(s, daysInYear(s.year)-1, `💸 Los 10 con más visitas de la temporada piden un 5% más de sueldo: ${top.map(t=>fname(t.id)).join(', ')}.`, ''); }catch(e){ console.error(e); } }
