import Confirmar from '../componentes/ventanas/Confirmar.vue'
import ImportarPartida from '../componentes/menu/ImportarPartida.vue'
import { ponerSkipScrollRestore, state } from '../juego/nucleo/estado.js'
import {
  _saveT, clearSlot, load, ponerSaveDirty, ponerSaveTimer, saveNow, slotMeta,
} from '../juego/nucleo/guardado.js'
import { abrirVentana } from '../vue/ventanas'
import { closeModal, goto, render, toast } from './nucleo/interfaz.js'

/* ---- menú de inicio: lo que hacen sus botones (se ve en componentes/menu) ---- */
export function toMenu(){ if(_saveT){ clearTimeout(_saveT); ponerSaveTimer(null); } ponerSaveDirty(false); if(state.company) saveNow(); state.company=null; state.seasons=[]; state.freestylers=[]; state.mundo=null; state.retirados=[]; state.ui.slot=null; state.ui.menuMode=null; state.ui.importedPool=null; closeModal(); ponerSkipScrollRestore(true); goto('dashboard'); }
export function menuNewSlot(n){
  const go=()=>{ clearSlot(n); state.company=null; state.seasons=[]; state.freestylers=[]; state.mundo=null; state.retirados=[]; state.ui.slot=n; state.ui.menuMode=null; closeModal(); goto('welcome'); };
  const m=slotMeta(n); if(!m) return go();
  abrirVentana(Confirmar, { titulo:`Sobrescribir slot ${n}`, antes:'Se borrará la partida guardada en este slot (', destacado:m.name, despues:'). Si quieres conservarla, cárgala y expórtala antes.', boton:'Sobrescribir', aceptar:go });
}
export function menuLoadSlot(n){ state.ui.menuMode=null; if(load(n)){ closeModal(); ponerSkipScrollRestore(true); goto('dashboard'); } else { toast('No se pudo cargar esa partida.'); render(); } }
export function menuImport(n){ state.ui.importSlot=n; closeModal(); document.getElementById('gameFileInput').click(); }
export function menuDeleteSlot(n){ const m=slotMeta(n); if(!m) return;
  abrirVentana(Confirmar, { titulo:`Borrar slot ${n}`, antes:'Se borrará ', destacado:m.name, despues:`${m.year?` (temporada ${m.year})`:''}. No se puede deshacer.`, boton:'Borrar', aceptar:()=>{ clearSlot(n); closeModal(); render(); } }); }
export function openImportPicker(){ abrirVentana(ImportarPartida, {}, { clase:'uqwide' }); }
