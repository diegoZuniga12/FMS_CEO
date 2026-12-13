import Confirmar from '../../componentes/ventanas/Confirmar.vue'
import { genStats } from '../../juego/datos/generador-freestylers.js'
import { cur, state, uid } from '../../juego/nucleo/estado.js'
import { clearSlot, flushSave, load, writeSlot } from '../../juego/nucleo/guardado.js'
import { doReset } from '../../juego/nucleo/partida.js'
import { abrirVentana } from '../../vue/ventanas'
import { closeModal, goto, render, toast } from './interfaz.js'

/* =========================================================================
   PARTIDA: nueva / importar / exportar
========================================================================= */
export function importPoolFile(ev){
  const file=ev.target.files[0]; if(!file) return;
  const r=new FileReader();
  r.onload=()=>{
    try{
      const d=JSON.parse(r.result);
      const list=(d.freestylers||[]).filter(f=>f && f.name);
      if(list.length<10) throw new Error('pocos');
      state.ui.importedPool=list.map(f=>{ const st=genStats(); return {id:uid('f'), name:f.name, country:f.country||'España', photo:f.photo||null, nivel:st.nivel, fama:st.fama}; });
      toast(`Importados ${list.length} freestylers. Se les han asignado nivel y fama al azar.`);
    }catch(e){ toast('Ese archivo no tiene una lista de freestylers válida (exporta desde tu gestor).'); }
    render();
  };
  r.readAsText(file); ev.target.value='';
}
export function exportGame(){
  flushSave();
  const dump={company:state.company, freestylers:state.freestylers, seasons:state.seasons, _counter:state._counter, mundo:state.mundo, retirados:state.retirados};
  const fname=`fms_ceo_${cur()?cur().year:'partida'}.json`;
  if(window.AndroidBridge && AndroidBridge.saveFile){ AndroidBridge.saveFile(fname, JSON.stringify(dump)); return; }
  const blob=new Blob([JSON.stringify(dump)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`fms_ceo_${cur()?cur().year:'partida'}.json`; a.click();
}
export function importGameFile(ev){
  const file=ev.target.files[0]; if(!file) return;
  const r=new FileReader();
  r.onload=()=>{
    let d; try{ d=JSON.parse(r.result); if(!d || !d.company || !Array.isArray(d.seasons)) throw 0; }catch(e){ toast('Ese archivo no es una partida de FMS CEO.'); return; }
    const n=state.ui.importSlot||state.ui.slot||1; state.ui.importSlot=null;
    try{ clearSlot(n); writeSlot(n, d); }catch(e){ clearSlot(n); toast('No cabe la partida en el guardado (demasiado grande). Borra algún slot e inténtalo de nuevo.'); return; }
    state.ui.menuMode=null; closeModal();
    if(load(n)){ toast(`Partida importada en el slot ${n}.`); goto('dashboard'); } else toast('No se pudo cargar la partida.');
  };
  r.readAsText(file); ev.target.value='';
}
export function resetGame(){
  abrirVentana(Confirmar, { titulo:'Borrar partida', antes:'Se pierde la empresa, las temporadas y los freestylers. Exporta antes si quieres conservarla.', boton:'Borrar partida', aceptar:doReset });
}
