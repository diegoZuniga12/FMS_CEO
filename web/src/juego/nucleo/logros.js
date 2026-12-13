import { state } from './estado.js'
import { pantalla } from './puente.js'

/* ---------- logros (estilo Steam / Xbox): se guardan en el dispositivo, para todas las partidas ---------- */
// {id, name, desc, pts, hidden} y su dibujo: mode y stars, o icon (img donde no hay iconos). hidden = logro secreto (no se ve qué es hasta conseguirlo)
export var ACHIEVEMENTS=[];
export const ACH_KEY='fms_ceo_ach';
// logros de estrellas de empresa: Empresario y Pandemia, de 1 a 5
(function(){
  const PTS={empresario:[10,15,20,30,50], pandemia:[15,20,30,40,60]};
  const NM={empresario:['Primeros pasos','Empresa en marcha','A media tabla','Casi en la cima','El CEO definitivo'], pandemia:['Sin público, con ganas','Aguantando el tirón','Negocio a puerta cerrada','Inmunes a la crisis','Superviviente de la pandemia']};
  ['empresario','pandemia'].forEach(m=>{ for(let n=1;n<=5;n++) ACHIEVEMENTS.push({id:`${m}_star${n}`, mode:m, stars:n, name:NM[m][n-1],
    desc:`Consigue ${n} estrella${n>1?'s':''} de empresa en el modo ${m==='empresario'?'Empresario':'Pandemia'}`, pts:PTS[m][n-1]}); });
})();
ACHIEVEMENTS.push({id:'azuky_fans', name:'Enfada a las fans de Azuky', desc:'Haz que las fans de Azuky se rebelen contra FMS México', pts:20, icon:'😡', img:'ach_angry'});
export function checkAchievements(){ const c=state.company; if(!c) return; const m=c.mode||'empresario';
  ACHIEVEMENTS.forEach(a=>{ if(a.mode && a.mode===m && (c.stars||0)>=a.stars) unlockAch(a.id); }); }
export function achStore(){ try{ return JSON.parse(localStorage.getItem(ACH_KEY)||'{}')||{}; }catch(e){ return {}; } }
export function achDone(){ const st=achStore(); return ACHIEVEMENTS.filter(a=>st[a.id]); }
export function achHas(id){ return !!achStore()[id]; }
export function unlockAch(id){ const a=ACHIEVEMENTS.find(x=>x.id===id); if(!a || achHas(id)) return false;
  const st=achStore(); st[id]=Date.now(); try{ localStorage.setItem(ACH_KEY, JSON.stringify(st)); }catch(e){}
  pantalla.achPopup(a); return true; }
