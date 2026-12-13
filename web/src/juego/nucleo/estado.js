
/* =========================================================================
   ESTADO
========================================================================= */
export const STORAGE_KEY = 'fms_ceo_v1';
export let state = { company:null, freestylers:[], seasons:[], logos:{}, mundo:null, retirados:[], _counter:1, view:{name:'dashboard', params:{}}, ui:{} };
export let _skipScrollRestore = false;
export function uid(p){ return p + (state._counter++); }
// quien se retira sigue existiendo para el historial; `activo` dice si todavía compite
export function fby(id){ return state.freestylers.find(f=>f.id===id) || (state.retirados||[]).find(f=>f.id===id); }
export function activo(id){ return state.freestylers.some(f=>f.id===id); }
export function fname(id){ const f=fby(id); return f? f.name : '—'; }
export function cur(){ return state.seasons[state.seasons.length-1]; }
/* LZ (algoritmo de lz-string, MIT © pieroxy): comprime el guardado ~6-10x en 15 bits por carácter */
export var LZ=(function(){
  const f=String.fromCharCode;
  function _compress(u, bits, getChar){
    if(u==null) return ''; let i, value, dict={}, dictToCreate={}, c='', wc='', w='', enlargeIn=2, dictSize=3, numBits=2, data=[], dVal=0, dPos=0, ii;
    const put=(v,n)=>{ for(let k=0;k<n;k++){ dVal=(dVal<<1)|(v&1); if(dPos==bits-1){ dPos=0; data.push(getChar(dVal)); dVal=0; } else dPos++; v>>=1; } };
    const emitW=()=>{
      if(Object.prototype.hasOwnProperty.call(dictToCreate,w)){
        if(w.charCodeAt(0)<256){ put(0,numBits); put(w.charCodeAt(0),8); } else { put(1,numBits); put(w.charCodeAt(0),16); }
        enlargeIn--; if(enlargeIn==0){ enlargeIn=Math.pow(2,numBits); numBits++; } delete dictToCreate[w];
      } else put(dict[w],numBits);
      enlargeIn--; if(enlargeIn==0){ enlargeIn=Math.pow(2,numBits); numBits++; } };
    for(ii=0; ii<u.length; ii++){ c=u.charAt(ii);
      if(!Object.prototype.hasOwnProperty.call(dict,c)){ dict[c]=dictSize++; dictToCreate[c]=true; }
      wc=w+c; if(Object.prototype.hasOwnProperty.call(dict,wc)) w=wc; else { emitW(); dict[wc]=dictSize++; w=String(c); } }
    if(w!=='') emitW();
    put(2,numBits);
    while(true){ dVal=(dVal<<1); if(dPos==bits-1){ data.push(getChar(dVal)); break; } else dPos++; }
    return data.join('');
  }
  function _decompress(length, resetValue, getNextValue){
    let dictionary=[], enlargeIn=4, dictSize=4, numBits=3, entry='', result=[], i, w, c, bits, resb, maxpower, power;
    const data={val:getNextValue(0), position:resetValue, index:1};
    const read=n=>{ let b=0; maxpower=Math.pow(2,n); power=1; while(power!=maxpower){ resb=data.val&data.position; data.position>>=1; if(data.position==0){ data.position=resetValue; data.val=getNextValue(data.index++); } b|=(resb>0?1:0)*power; power<<=1; } return b; };
    for(i=0;i<3;i++) dictionary[i]=i;
    const next=read(2);
    switch(next){ case 0: c=f(read(8)); break; case 1: c=f(read(16)); break; case 2: return ''; }
    dictionary[3]=c; w=c; result.push(c);
    while(true){
      if(data.index>length) return '';
      c=read(numBits);
      switch(c){ case 0: dictionary[dictSize++]=f(read(8)); c=dictSize-1; enlargeIn--; break;
        case 1: dictionary[dictSize++]=f(read(16)); c=dictSize-1; enlargeIn--; break;
        case 2: return result.join(''); }
      if(enlargeIn==0){ enlargeIn=Math.pow(2,numBits); numBits++; }
      if(dictionary[c]) entry=dictionary[c]; else { if(c===dictSize) entry=w+w.charAt(0); else return null; }
      result.push(entry); dictionary[dictSize++]=w+entry.charAt(0); enlargeIn--; w=entry;
      if(enlargeIn==0){ enlargeIn=Math.pow(2,numBits); numBits++; } }
  }
  return {
    compressToUTF16(s){ if(s==null) return ''; return _compress(s,15,a=>f(a+32))+' '; },
    decompressFromUTF16(c){ if(c==null) return ''; if(c=='') return null; return _decompress(c.length,16384,i=>c.charCodeAt(i)-32); }
  };
})();
// borradores de la interfaz (cruces, exhibiciones, sedes…) de otra partida: fuera al empezar o cargar una
export function clearUiDrafts(){ try{ Object.keys(state.ui).filter(x=>/^(jnav_|exA_|exB_|exQ_|draft_|wsd_|venJ_|sf_|sall_|ssort_|hj_)/.test(x)).forEach(x=>delete state.ui[x]); state.ui.wsQ=''; state.ui.poM=null; }catch(e){} }
// otros módulos no pueden reasignar estas variables directamente
export function ponerSkipScrollRestore(valor){ _skipScrollRestore=valor; return valor; }
