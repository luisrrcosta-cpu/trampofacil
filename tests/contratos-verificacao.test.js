import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const script=await readFile(new URL('../contratos-verificacao.js',import.meta.url),'utf8');
const context={crypto:webcrypto,TextEncoder};
context.globalThis=context;
vm.runInNewContext(script,context);
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
const cliente='11111111-1111-4111-8111-111111111111';
const profissional='22222222-2222-4222-8222-222222222222';
const pedido='33333333-3333-4333-8333-333333333333';
const conteudo=JSON.stringify({solicitacao_id:pedido,cliente_usuario_id:cliente,profissional_usuario_id:profissional,versao_minuta:'rev1'});
const minuta='Texto de ensaio para verificação de integridade.';
function arquivo(){
 const hashSnapshot=hash(conteudo);
 return {formato:'trampofacil.verificacao-contrato.v1',contrato:{
  solicitacao_id:pedido,versao_id:'44444444-4444-4444-8444-444444444444',revisao:1,
  conteudo_serializado:conteudo,hash_snapshot_sha256:hashSnapshot,
  minuta:{versao:'rev1',texto_integral:minuta,hash_sha256:hash(minuta)},
  aceites:[{usuario_id:cliente,papel:'cliente',hash_exibido:hashSnapshot,declaracao_confirmada:true,criado_em:'2026-12-02T12:00:00Z'}]
 }};
}
test('verificador offline aceita conteúdo consistente e declara limite de origem',async()=>{
 const r=await context.verificarArquivoContrato(arquivo());
 assert.equal(r.valido,true);
 assert.match(r.falhas[0],/aceite não têm prova criptográfica independente/);\n assert.match(r.falhas[0],/não comprova origem/);
});
test('verificador rejeita snapshot ou minuta alterados sem atualizar seus hashes',async()=>{
 const a=arquivo();a.contrato.conteudo_serializado+=' ';
 assert.equal((await context.verificarArquivoContrato(a)).valido,false);
 const b=arquivo();b.contrato.minuta.texto_integral+=' alterado';
 assert.equal((await context.verificarArquivoContrato(b)).valido,false);
});
test('verificador rejeita aceite atribuído a outra conta ou com outro hash',async()=>{
 const a=arquivo();a.contrato.aceites[0].usuario_id='55555555-5555-4555-8555-555555555555';
 assert.equal((await context.verificarArquivoContrato(a)).valido,false);
 const b=arquivo();b.contrato.aceites[0].hash_exibido='0'.repeat(64);
 assert.equal((await context.verificarArquivoContrato(b)).valido,false);
});
test('página não carrega terceiros, rede ou conteúdo como HTML',async()=>{
 const html=await readFile(new URL('../verificar-contrato.html',import.meta.url),'utf8');
 const ui=await readFile(new URL('../verificar-contrato.js',import.meta.url),'utf8');
 assert.match(html,/connect-src 'none'/);
 assert.match(html,/script-src 'self'/);
 assert.doesNotMatch(html,/<script[^>]+src=["']https?:/i);
 assert.match(ui,/textContent/);
 assert.doesNotMatch(ui,/fetch\s*\(|XMLHttpRequest|innerHTML/);
});
