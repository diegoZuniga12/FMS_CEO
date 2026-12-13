import FichaCompetidor from '../componentes/base-de-datos/FichaCompetidor.vue'
import FichaJurado from '../componentes/base-de-datos/FichaJurado.vue'
import Confirmar from '../componentes/ventanas/Confirmar.vue'
import { nrm } from '../juego/datos/constantes.js'
import { customJD, dbList, saveCustomJD } from '../juego/nucleo/base-de-datos.js'
import { customFS, saveCustomFS } from '../juego/nucleo/competidores-propios.js'
import { state } from '../juego/nucleo/estado.js'
import { abrirVentana } from '../vue/ventanas'
import { closeModal, render, toast } from './nucleo/interfaz.js'

/* Base de datos del menú: abrir y borrar fichas (se ve en componentes/base-de-datos).
   El borrador de lo que se edita está en state.ui; keep=true lo conserva al volver de «¿Seguro?». */
export function dbOpen(key, keep){
  const f = key==='new' ? {key:'new', name:'', country:'España', nivel:50, fama:50, style:'Punchline', photo:null, custom:true, mfu:false, rb:true} : dbList().find(x=>x.key===key); if(!f) return;
  if(!keep || !state.ui.dbE || state.ui.dbE.key!==key) state.ui.dbE={key, name:f.name, origName:f.name, country:f.country, nivel:f.nivel, fama:f.fama, style:f.style, photo:f.photo||null, mfu:!!f.mfu, rb:f.rb!==false};
  abrirVentana(FichaCompetidor, {f});
}
export function dbDelete(cid){ const c=customFS().find(x=>x.cid===cid); if(!c) return;
  abrirVentana(Confirmar, { titulo:`🗑️ Borrar a ${c.name}`, antes:'Se quitará de la base de competidores y ya no aparecerá en partidas nuevas. En las partidas donde ya está seguirá estando.', boton:'Borrar', cancelar:()=>dbOpen('c:'+cid, true),
    aceptar:()=>{ saveCustomFS(customFS().filter(x=>x.cid!==cid)); saveCustomJD(customJD().filter(x=>!(x.fs && nrm(x.name)===nrm(c.name)))); state.ui.dbE=null; closeModal(); toast('Competidor borrado.'); render(); } }); }
export function dbJdOpen(jid, keep){
  const c = jid==='new' ? {jid:'new', name:'', country:'España', photo:null, cost:500, likes:['Punchline','Flow']} : customJD().find(x=>x.jid===jid); if(!c) return;
  if(!keep || !state.ui.dbJ || state.ui.dbJ.jid!==jid) state.ui.dbJ={jid, name:c.name, country:c.country||'España', photo:c.photo||null, cost:c.cost, likes:[c.likes[0], c.likes[1]||c.likes[0]]};
  abrirVentana(FichaJurado, {jid, nombre:c.name});
}
export function dbJdDelete(jid){ const c=customJD().find(x=>x.jid===jid); if(!c) return;
  abrirVentana(Confirmar, { titulo:`🗑️ Borrar a ${c.name}`, antes:'Dejará de estar disponible como jurado. Si lo tenías en una liga en pretemporada, se quitará de ahí.', boton:'Borrar', cancelar:()=>dbJdOpen(jid, true),
    aceptar:()=>{ saveCustomJD(customJD().filter(x=>x.jid!==jid)); state.ui.dbJ=null; closeModal(); toast('Jurado borrado.'); render(); } }); }
