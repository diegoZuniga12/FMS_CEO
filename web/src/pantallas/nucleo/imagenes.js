// foto de un competidor o jurado propio: cuadrado de 160 px, un poco por encima del centro para que salga la cara
export function leerFoto(file){
  return new Promise((bien, mal)=>{
    const r=new FileReader(); r.onerror=mal;
    r.onload=()=>{ const im=new Image(); im.onerror=mal;
      im.onload=()=>{ const S=160, c=document.createElement('canvas'); c.width=S; c.height=S;
        const k=Math.max(S/im.width, S/im.height), w=im.width*k, h=im.height*k; c.getContext('2d').drawImage(im,(S-w)/2,(S-h)/2.6,w,h);
        bien(c.toDataURL('image/jpeg',0.82)); };
      im.src=r.result; };
    r.readAsDataURL(file); });
}
