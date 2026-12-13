// sin menú contextual (clic derecho / pulsación larga) ni doble clic, salvo en campos de texto; sin zoom con pellizco ni ctrl+rueda
export function bloquearGestos(){
  document.addEventListener('contextmenu', e=>{ if(!e.target.closest('input,textarea,select')) e.preventDefault(); });
  document.addEventListener('dblclick', e=>{ if(!e.target.closest('input,textarea')) e.preventDefault(); });
  document.addEventListener('gesturestart', e=>e.preventDefault());
  document.addEventListener('touchmove', e=>{ if(e.touches && e.touches.length>1) e.preventDefault(); }, {passive:false});
  document.addEventListener('wheel', e=>{ if(e.ctrlKey) e.preventDefault(); }, {passive:false});
}
