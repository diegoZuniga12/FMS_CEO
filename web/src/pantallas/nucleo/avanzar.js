import { isRB, rbEvent, rbdef } from '../../juego/competiciones/red-bull.js'
import { MFU } from '../../juego/competiciones/under.js'
import { INTL, ldef } from '../../juego/datos/constantes.js'
import { cur, fname, state } from '../../juego/nucleo/estado.js'
import { monthOf } from '../../juego/nucleo/fechas.js'
import { PAIR_DEADLINE } from '../../juego/simulacion/batallas-fms.js'
import { simulateDay } from '../../juego/simulacion/simulacion.js'
import { intlSpkAuto } from '../../juego/staff/internacional.js'
import { intlJdAuto } from '../../juego/staff/jurados.js'
import { showAscGain } from '../../componentes/ascenso/ventanas'
import { abrirVotacion } from '../../componentes/red-bull/votacion'
import { showExhibEvent, showReplace, showStream, showUQ } from '../../componentes/eventos/ventanas'
import { showSummary } from '../../componentes/resumen/ventanas'
import { goto, render, toast } from './interfaz.js'
import { openLineup, openPairs } from '../../componentes/redes/ventanas'
import { openFMSShow } from '../../componentes/shows/jornada/jornada'
import { openRBShow } from '../../componentes/shows/torneo/torneo'
import { openMFU } from '../../componentes/shows/visitas/visitas'
import { abrirStaffInternacional } from '../../componentes/internacional/ventanas-staff'

export function advance(mode){
  const s=cur(); if(s.phase!=='live') return;
  const played=[]; const startMonth=monthOf(s.year,s.day);
  let guard=0;
  while(s.phase==='live' && guard++<400){
    const ev=simulateDay(mode==='year');
    if(s.ascPop){ const e=s.ascPop; s.ascPop=null; render(); showAscGain(e.key, e.day); return; }
    if(ev && ev.pause==='uq'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); showUQ(ev.uq); return;
    }
    if(ev && ev.pause==='pairs'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); openPairs(ev.key, ev.j); return;
    }
    if(ev && ev.pause==='lineup'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); openLineup(ev.key); return;
    }
    if(ev && (ev.pause==='ispk' || ev.pause==='ijud')){ render(); state.ui.ispk=[]; state.ui.idj=null; state.ui.ijd=[]; try{ abrirStaffInternacional(); }catch(e){ console.error(e); intlJdAuto(s); intlSpkAuto(s); toast('Staff del Internacional elegido automáticamente.'); render(); } return; }
    if(ev && ev.pause==='replace'){ render(); showReplace(ev.key); return; }
    if(ev && ev.pause==='exhib'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); showExhibEvent(ev.xe); return;
    }
    if(ev && ev.pause==='stream'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); showStream(ev.st); return;
    }
    if(ev && ev.pause==='fms'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); openFMSShow(ev.key); return;
    }
    if(ev && ev.pause==='fu'){ if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day); render(); openRBShow('fu_'+ev.key); return; }
    if(ev && ev.pause==='under'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); if(ev.key===MFU.key) openMFU(ev.day); else openRBShow(ev.key); return;
    }
    if(ev && ev.pause==='rb'){
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); openRBShow(ev.key); return;
    }
    if(ev && ev.pause==='vote'){
      toast(played.length? `Se jugaron ${played.length} fecha(s). Se abre la votación de Red Bull.` : 'Se abre la votación de comodines de Red Bull.');
      if(state.view.name==='calendar') state.ui.calMonth=monthOf(s.year,s.day);
      render(); setTimeout(abrirVotacion,30); return;
    }
    if(ev && ev.pause){
      if(played.length) toast(`Se jugaron ${played.length} fecha(s). Ahora toca elegir los enfrentamientos de la J${ev.j} de ${ldef(ev.key).name}.`);
      else toast(`Quedan ${Math.max(0,(ev.day!=null?ev.day:s.day)-s.day)} días para la J${ev.j} de ${ldef(ev.key).name}: elige los enfrentamientos (hay que tenerlos ${PAIR_DEADLINE} días antes).`);
      delete state.ui['jnav_'+ev.key];   // se abre en la jornada que espera sus cruces
      goto('league',{key:ev.key}); return;
    }
    if(ev) played.push(ev);
    if(mode==='day') break;
    if(mode==='event' && ev) break;
  }
  if(state.view.name==='calendar' && s.phase==='live') state.ui.calMonth=monthOf(s.year,s.day);
  if(s.phase==='done'){ render(); showSummary(); return; }
  if(played.length===1){ const e=played[0]; toast(e.key===INTL.key? `Se jugó el ${INTL.name}.` : (isRB(e.key)? `Se jugó la ${rbdef(e.key).name}: gana ${fname(rbEvent(s,e.key).champion)}.` : `Se jugó la J${e.j} de ${ldef(e.key).name}.`)); }
  else if(played.length>1) toast(`Se jugaron ${played.length} fechas.`);
  render();
}
