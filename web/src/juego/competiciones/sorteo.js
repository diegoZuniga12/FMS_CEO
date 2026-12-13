// Prepara el cuadro de un torneo antes de enseñarlo: quién participa y en qué orden salen los cruces.
import { fuDraw } from './ascenso.js'
import { isFU, isUnder, showEv } from './cuadros.js'
import { RB_INT, koSpread, rbDraw, rbResolveVote, rbSanitize } from './red-bull.js'
import { udef, underDraw } from './under.js'
import { INTL } from '../datos/constantes.js'
import { shuffle } from '../simulacion/ligas.js'
import { intlQualifiers } from '../simulacion/simulacion.js'

const FU_PLAZAS=8, UNDER_PLAZAS=16;

export function cuadroDeOcho(key){ return isFU(key) || (isUnder(key) && (udef(key).size||UNDER_PLAZAS)===8); }

function prepararInternacional(s, ev){
  if(ev.order) return;
  const q=intlQualifiers(s); ev.qualifiers=q.ids; ev.note=q.note; ev.order=koSpread(q.ids);
}
function prepararUnder(ev, plazas, sortear){
  if(!ev.participants || ev.participants.length!==plazas) sortear();
  if(!ev.order || ev.order.length!==plazas) ev.order=shuffle(ev.participants);
}
function prepararRedBull(s, key, ev){
  if(!s.rb.drawn) rbDraw(s);
  rbSanitize(s);
  const internacional=key===RB_INT.key;
  if(internacional && !ev.voted) rbResolveVote(s, []);
  const ids=internacional ? ev.qualifiers : ev.participants;
  if(!ev.order || ev.order.length!==ids.length) ev.order=internacional ? koSpread(ids) : shuffle(ids);
}
// si el sorteo ya estaba hecho no lo cambia
export function prepararSorteo(s, key){
  const ev=showEv(s,key);
  if(key===INTL.key) prepararInternacional(s, ev);
  else if(isFU(key)) prepararUnder(ev, FU_PLAZAS, ()=>{ ev.participants=fuDraw(s, key.slice(3)); });
  else if(isUnder(key)) prepararUnder(ev, udef(key).size||UNDER_PLAZAS, ()=>underDraw(ev));
  else prepararRedBull(s, key, ev);
  return ev;
}
