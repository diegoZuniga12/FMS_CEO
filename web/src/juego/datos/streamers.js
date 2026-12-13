import { FACES } from './caras.js'
import { LOGOS, WS } from './constantes.js'
import { EXTRA_IMG } from './imagenes.js'

/* =========================================================================
   STREAMERS: Force y Rodrigo Quesada opinan de tu jornada al día siguiente
========================================================================= */
export const STREAMERS = {
  force:  {name:'Force', photo:"img/streamers/force.jpg", pGood:0.7},
  quesada:{name:'Rodrigo Quesada', photo:"img/streamers/quesada.jpg", pGood:0.4},
};
STREAMERS.gavyria={name:'Gavyria', pGood:0.6, photo:null};
 STREAMERS.yagami={name:'Yagami', pGood:0.5, photo:null};
export function streamerPhoto(S){ return S.photo || (typeof FACES!=='undefined' && FACES[S.name]) || null; }
if(typeof EXTRA_IMG!=='undefined'){ LOGOS[WS.key]=EXTRA_IMG.ws; STREAMERS.yagami.photo=EXTRA_IMG.yagami; }
export const STREAM_CHANCE = 1;   // siempre habla alguien; solo cambia quién
