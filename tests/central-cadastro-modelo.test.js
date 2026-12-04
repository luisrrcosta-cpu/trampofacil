import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCadastroCentral} from '../central-cadastro-modelo.js';
const dados={categoria:'eletricista',urgencia:'urgente',bairro:' Centro ',telefone:'não enviar'};
const sessao={requisitar:fn=>fn('ficticio')};
test('cadastro transmite somente campos autorizados',async()=>{
 const id='11111111-1111-4111-8111-111111111111';
 const cadastrar=criarCadastroCentral(sessao,async(token,payload)=>{
 assert.equal(token,'ficticio');
 assert.deepEqual(payload,{p_categoria:'eletricista',p_urgencia:'urgente',p_bairro:'Centro'});
 return {ok:true,json:async()=>id};
 });
 assert.equal(await cadastrar(dados),id);
});
test('cadastro rejeita entrada inválida, acesso negado e resposta inválida',async()=>{
 await assert.rejects(criarCadastroCentral(sessao,()=>assert.fail())({...dados,bairro:''}));
 await assert.rejects(criarCadastroCentral(sessao,async()=>({ok:false})) (dados),/não autorizado/);
 await assert.rejects(criarCadastroCentral(sessao,async()=>({ok:true,json:async()=>({})}))(dados),/Resposta inválida/);
});
