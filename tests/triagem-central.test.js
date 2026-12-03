import {test} from 'node:test';
import assert from 'node:assert/strict';
import {categoriasTriagem, prepararTriagem} from '../triagem-central.js';
const base={categoria:'eletricista',urgencia:'urgente',bairro:' Centro '};
test('triagem aceita categorias prioritárias e normaliza bairro',()=>{
 for(const categoria of categoriasTriagem){
 const r=prepararTriagem({...base,categoria});
 assert.equal(r.categoria,categoria);assert.equal(r.bairro,'Centro');assert.equal(r.cidade,'São João da Boa Vista');assert.ok(Object.isFrozen(r));assert.match(r.aviso,/Não confirma/);
 }
});
test('triagem rejeita categorias e urgências desconhecidas',()=>{
 assert.throws(()=>prepararTriagem({...base,categoria:'outro'}));
 assert.throws(()=>prepararTriagem({...base,urgencia:'imediato'}));
});
test('triagem rejeita bairro inválido',()=>{
 for(const bairro of [null,'','a','x'.repeat(81),'Centro\nRua']) assert.throws(()=>prepararTriagem({...base,bairro}));
});
test('triagem não inclui campos pessoais adicionais',()=>{
 const r=prepararTriagem({...base,telefone:'123',nome:'Teste'});
 assert.deepEqual(Object.keys(r).sort(),['aviso','bairro','categoria','cidade','urgencia']);
 assert.equal(prepararTriagem({...base,urgencia:'programado'}).urgencia,'programado');
});
