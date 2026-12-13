import { SANDBOX_MONEY, START_MONEY, STAR_THRESHOLDS, isWS, ldef } from '../datos/constantes.js'
import { fHome } from '../datos/estilos.js'
import { sponsorOffers, sponsorPlayz } from '../economia/patrocinadores.js'
import { mergeCustoms } from './competidores-propios.js'
import { STORAGE_KEY, clearUiDrafts, state } from './estado.js'
import { clearSlot, newSeason, sandboxUnlocked, save } from './guardado.js'
import { mundo } from './ganchos.js'
import { generatePool } from './plantel.js'
import { pantalla } from './puente.js'

export function gameMode(){ return (state.company && state.company.mode) || 'empresario'; }
export function isSandbox(){ return gameMode()==='sandbox'; }
export function isPandemic(){ return gameMode()==='pandemia'; }
// fichar extranjeros: nunca en Pandemia; en Empresario se desbloquea con la 1ª estrella (las exhibiciones con extranjeros siempre se pueden)
export function foreignLocked(){ return isPandemic() || (gameMode()==='empresario' && (state.company.stars||0)<1); }
export function isForeignTo(key, f){ const d=ldef(key); return !!(f && !isWS(key) && d && d.countries && !d.countries.includes(fHome(f))); }
export const GAME_MODES=[
  {k:'sandbox', name:'Sandbox', img:'mode_sandbox', txt:'Empiezas en el modo infinito: todo desbloqueado, 5 estrellas y dinero infinito. Para montar las FMS que quieras sin preocuparte de nada.'},
  {k:'empresario', name:'Empresario', img:'mode_empresario', txt:'La partida normal: empiezas sin estrellas, con poco dinero y una sola liga, y vas haciendo crecer la empresa temporada a temporada. Si cierras una temporada en negativo, bancarrota.'},
  {k:'pandemia', name:'Pandemia', img:'mode_pandemia', txt:'El modo difícil. No hay público: ni taquilla ni Torneo de Plazas, solo ganas con visitas y patrocinadores, y no se puede fichar fuera del país. Las estrellas no son automáticas: si cierras con muchas pérdidas no subes, y con pérdidas enormes bajas. A cambio, +10% de visitas y desde la primera temporada puedes firmar con Playz. Si cierras una temporada en negativo, bancarrota.'}];
// empieza una partida nueva con el modo elegido en state.ui.gameMode
export function crearPartida(nombre){
  clearUiDrafts();
  const name=(nombre||'').trim()||'FMS';
  let mode=state.ui.gameMode||'empresario'; if(mode==='sandbox' && !sandboxUnlocked()) mode='empresario';
  state.company={name, stars:0, reputation:0, money:START_MONEY, dbv:12, mode}; state.ui.tutQ=null;
  if(mode==='sandbox'){ Object.assign(state.company, {stars:5, reputation:STAR_THRESHOLDS[5], money:SANDBOX_MONEY, infinite:true, tutLU:true, tut:{s2:true, intl:true, inf:true}}); }
  if(!state.ui.importedPool) state.freestylers=generatePool();
  else state.freestylers=state.ui.importedPool;
  mergeCustoms();
  state.mundo=null; state.retirados=[];
  state.seasons=[]; state.seasons.push(newSeason(null));
  state.ui.importedPool=null; state.company.spStart=true; sponsorOffers(state.company.stars||0, 3);
  if(state.company.mode==='pandemia') sponsorPlayz(state.company.stars||0);
  mundo.alCrear();
  if(!state.ui.slot) state.ui.slot=1; save();
  pantalla.goto('dashboard');
}
export function doReset(){ const n=state.ui.slot||1; clearSlot(n); try{ localStorage.removeItem(STORAGE_KEY); }catch(e){} state.company=null; state.seasons=[]; state.freestylers=[]; state.mundo=null; state.retirados=[]; state.ui.slot=n; pantalla.closeModal(); pantalla.goto('welcome'); }
