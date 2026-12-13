import { escucharF11 } from '../../componentes/ajustes/pantalla-completa'
import { applyCustomJudges } from '../../juego/nucleo/base-de-datos.js'
import { state } from '../../juego/nucleo/estado.js'
import { flushSave, migrateSlots, save } from '../../juego/nucleo/guardado.js'
import { bloquearGestos } from './gestos.js'
import { render } from './interfaz.js'
import { guardarSesion, restaurarSesion } from './sesion.js'

/* ---------- arranque ---------- */
export function init(){
  state.ui.devStats=false;
  migrateSlots(); state.ui.slot=null; state.view={name:'dashboard',params:{}};
  if(!restaurarSesion()){ state.ui.slot=null; render(); }   // sin nada que recuperar, se empieza en el menú
  window.addEventListener('pagehide', ()=>{ guardarSesion(); if(state.company){ save(); flushSave(); } });
}
// lo llama App.vue cuando los contenedores ya están en la página
export function arrancar(){
['pagehide','beforeunload'].forEach(e=>window.addEventListener(e, ()=>flushSave()));
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') flushSave(); });
bloquearGestos(); escucharF11();
applyCustomJudges();
init();
// móvil: app instalable (PWA), sin conexión y en horizontal
if('serviceWorker' in navigator && /^https?:/.test(location.protocol)){ window.addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); }); }
document.addEventListener('pointerdown', function lockOnce(){ document.removeEventListener('pointerdown', lockOnce);
  try{ if(screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(()=>{}); }catch(e){} }, {once:false});
}
