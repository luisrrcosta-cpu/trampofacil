'use strict';

const limiteGaleria=6;
function galeriaCaminhoValido(caminho,id){
 return typeof caminho==='string'&&caminho.length===77&&/^[0-9a-f-]{36}\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.jpg$/.test(caminho)&&(!id||caminho.startsWith(id+'/'));
}
function legendaGaleria(valor){
 if(typeof valor!=='string'||/[\u0000-\u001f\u007f-\u009f]/.test(valor))throw new Error('Descreva o trabalho com 2 a 120 caracteres, sem quebras de linha.');
 const texto=valor.trim().normalize('NFC');
 if(Array.from(texto).length<2||Array.from(texto).length>120)throw new Error('Descreva o trabalho com 2 a 120 caracteres.');
 return texto;
}
function galeriaValida(lista,id,pendente=false){
 if(!Array.isArray(lista)||lista.length>limiteGaleria)return false;
 const usados=new Set();
 return lista.every(item=>{
  try{
   if(!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).some(k=>!['foto_path','foto_objeto_id','legenda'].includes(k)))return false;
   if(!galeriaCaminhoValido(item.foto_path,id)||usados.has(item.foto_path)||item.legenda!==legendaGaleria(item.legenda))return false;
   if(!(pendente&&item.foto_objeto_id===undefined)&&!(typeof item.foto_objeto_id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.foto_objeto_id)))return false;
   usados.add(item.foto_path);return true;
  }catch{return false;}
 });
}
function galeriasCorrespondem(desejada,salva){
 return galeriaValida(desejada,undefined,true)&&galeriaValida(salva)&&desejada.length===salva.length&&desejada.every((item,i)=>
  item.foto_path===salva[i].foto_path&&item.legenda===salva[i].legenda&&(item.foto_objeto_id===undefined||item.foto_objeto_id===salva[i].foto_objeto_id));
}
