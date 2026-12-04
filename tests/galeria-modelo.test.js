import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const contexto=vm.createContext({});vm.runInContext(await readFile(new URL('../galeria-modelo.js',import.meta.url),'utf8'),contexto);
const id='00000000-0000-4000-8000-000000000001';
const item=n=>({foto_path:id+'/00000000-0000-4000-8000-'+String(n).padStart(12,'0')+'.jpg',foto_objeto_id:'10000000-0000-4000-8000-'+String(n).padStart(12,'0'),legenda:'Trabalho '+n});
test('galeria: valida metadados limitados, duplicatas, legendas e pasta do perfil',()=>{
 assert.equal(contexto.galeriaValida([],id),true);assert.equal(contexto.galeriaValida([item(1)],id),true);
 assert.equal(contexto.galeriaValida(Array.from({length:6},(_,i)=>item(i+1)),id),true);
 for(const lista of [null,{},[item(1),item(1)],Array.from({length:7},(_,i)=>item(i+1)),[{...item(1),url:'https://externo.invalid'}],[{...item(1),legenda:'x'}],[{...item(1),foto_objeto_id:'sem-versao'}],[{...item(1),foto_path:'../arquivo.jpg'}]])assert.equal(contexto.galeriaValida(lista,id),false);
 assert.equal(contexto.galeriaValida([item(1)],'00000000-0000-4000-8000-000000000002'),false);
 assert.equal(contexto.legendaGaleria('  Pintura  '),'Pintura');assert.throws(()=>contexto.legendaGaleria('Linha\nOutra'));
});
test('galeria: confirma resposta idempotente sem confundir versão ou ordem',()=>{
 const pendente={foto_path:item(1).foto_path,legenda:item(1).legenda};
 assert.equal(contexto.galeriasCorrespondem([pendente],[item(1)]),true);
 assert.equal(contexto.galeriasCorrespondem([item(1)],[{...item(1),foto_objeto_id:item(2).foto_objeto_id}]),false);
 assert.equal(contexto.galeriasCorrespondem([item(1),item(2)],[item(2),item(1)]),false);
 assert.equal(contexto.galeriasCorrespondem([pendente],[{...item(1),legenda:'Outro trabalho'}]),false);
});
