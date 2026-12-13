import { fuDef } from './ascenso.js'
import { rbEvent, rbdef } from './red-bull.js'
import { udef } from './under.js'
import { INTL } from '../datos/constantes.js'

export function isUnder(key){ return /^u_/.test(key||''); }
export function isFU(key){ return /^fu_/.test(key||''); }
export function showEv(s,key){ if(isFU(key)){ const L=s.leagues[key.slice(3)]; if(!L.fu) L.fu={}; if(L.fu.day==null) L.fu.day=L.fuDate; return L.fu; } return key===INTL.key ? s.intl : (isUnder(key) ? (s.under||[]).find(e=>e.key===key) : rbEvent(s,key)); }
export function showName(key){ if(isFU(key)) return fuDef(key.slice(3)).name; return key===INTL.key ? INTL.name : (isUnder(key) ? udef(key).name : rbdef(key).name); }
