import test from 'node:test';
import assert from 'node:assert/strict';
import {criarConsultaCentral} from '../painel-central-acesso.js';
test('consulta usa token da sessão e paginação limitada',async()=>{
 const controle={requisitar:fn=>fn('token-ficticio')};
 const consulta=criarConsultaCentral(controle,async(token,args)=>{
 assert.equal(token,'token-ficticio');assert.deepEqual(args,{p_limite:21,p_offset:0});
 return {ok:true,json:async()=>[{estado:'novo'}]};
 });
 assert.deepEqual(await consulta(),[{estado:'novo'}]);
});
test('consulta falha fechada sem sessão, acesso negado ou resposta inválida',async()=>{
 const semSessao={requisitar:async()=>{throw new Error('Sem sessão')}};
 await assert.rejects(criarConsultaCentral(semSessao,()=>assert.fail('não deve chamar transporte'))(),/Sem sessão/);
 const controle={requisitar:fn=>fn('teste')};
 await assert.rejects(criarConsultaCentral(controle,async()=>({ok:false,json:()=>assert.fail()}))(),/não autorizada/);
 for(const dados of [{},Array(22).fill({})]) await assert.rejects(criarConsultaCentral(controle,async()=>({ok:true,json:async()=>dados}))(),/Resposta inválida/);
});


test('consulta preserva status de expiração sem ler mensagem ou dados da resposta negada',async()=>{
 const controle={requisitar:fn=>fn('teste')};
 for(const status of [401,403,500]){
  const consulta=criarConsultaCentral(controle,async()=>({ok:false,status,json:()=>assert.fail('não ler corpo negado')}));
  await assert.rejects(consulta(),erro=>erro.status===status && erro.message==='Consulta não autorizada ou indisponível');
 }
});


test('consulta calcula offset e rejeita páginas inválidas antes de consultar sessão',async()=>{
 const offsets=[];const controle={requisitar:fn=>fn('teste')};
 const consulta=criarConsultaCentral(controle,async(token,args)=>{offsets.push(args);return {ok:true,json:async()=>[]};});
 await consulta(1);await consulta(500);
 assert.deepEqual(offsets,[{p_limite:21,p_offset:20},{p_limite:21,p_offset:10000}]);
 for(const pagina of [-1,501,1.2,null,'1',NaN,Infinity])await assert.rejects(consulta(pagina),/Página inválida/);
 assert.equal(offsets.length,2);
});
