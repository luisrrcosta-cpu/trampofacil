import test from 'node:test';
import assert from 'node:assert/strict';
import {criarClienteFilaCentral} from '../painel-central-cliente.js';
const origem='https://trampofacil-homologacao-luis.artfulazure32.chatgpt.site';
const config={ambiente:'homologacao',url:'https://asdszqtpydiowgerxwee.supabase.co',autenticacaoPronta:true,chavePublicavel:'sb_publishable_teste'};
const controle={requisitar:fn=>fn('token-ficticio')};
const linha={id:'11111111-1111-4111-8111-111111111111',categoria:'eletricista',urgencia:'urgente',estado:'novo',bairro:'Centro',criado_em:'2026-12-04T12:00:00Z'};
test('cliente fila envia somente paginação ao endpoint exato sem cookies, cache ou redirects',async()=>{
 const c=criarClienteFilaCentral(controle,config,()=>origem,async(url,op)=>{
  assert.equal(url,config.url+'/rest/v1/rpc/central_consultar_fila');assert.equal(op.method,'POST');
  assert.deepEqual(JSON.parse(op.body),{p_limite:21,p_offset:0});
  assert.equal(op.headers.Authorization,'Bearer token-ficticio');assert.equal(op.headers.apikey,config.chavePublicavel);
  assert.equal(op.credentials,'omit');assert.equal(op.redirect,'error');assert.equal(op.cache,'no-store');assert.ok(op.signal);
  return {ok:true,json:async()=>[linha]};
 });assert.deepEqual(await c(),[linha]);
});
test('cliente fila bloqueia outras origens e configuração de produção antes da rede',async()=>{
 for(const o of ['http://trampofacil-homologacao-luis.artfulazure32.chatgpt.site',origem+'.externo.invalid','https://externo.invalid','null'])
  await assert.rejects(criarClienteFilaCentral(controle,config,()=>o,()=>assert.fail())(),/origem/);
 for(const c of [{...config,ambiente:'producao'},{...config,url:'https://outro.supabase.co'},{...config,autenticacaoPronta:false},{...config,chavePublicavel:'service_role'}])
  await assert.rejects(criarClienteFilaCentral(controle,c,()=>origem,()=>assert.fail())(),/origem/);
});
test('cliente fila recusa acesso negado, dados excessivos e payload inesperado',async()=>{
 await assert.rejects(criarClienteFilaCentral(controle,config,()=>origem,async()=>({ok:false,status:403}))(),/não autorizada/);
 for(const dados of [[{...linha,telefone:'nao-expor'}],[{...linha,id:'invalido'}],[{...linha,estado:'concluido'}],[{...linha,bairro:'\nCentro'}],[{...linha,criado_em:'invalido'}],[linha,linha],Array(22).fill(linha)]){
  await assert.rejects(criarClienteFilaCentral(controle,config,()=>origem,async()=>({ok:true,json:async()=>dados}))(),/inválida/);
 }
});

